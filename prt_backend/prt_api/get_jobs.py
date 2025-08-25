"""
PRT API Lambda function for retrieving jobs.
Handles authentication via Cognito User Pool Authorizer and calls GMC API.
"""

import json
import logging
from typing import Dict, Any
from auth_utils import get_user_info
from gmc_client import GmcClient, GmcApiError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for GET /jobs endpoint.
    
    Query Parameters:
        filter: JSON object with job filters (optional)
        sort: JSON array with sort fields (optional) 
        numberOfJobs: Maximum jobs to return (default: 10)
        offset: Pagination offset (default: 0)
        
    Returns:
        JSON response with jobs list filtered by user's partner company
    """
    try:
        # Get user info from Cognito authorizer
        user_info = get_user_info(event)
        partner_company = user_info['partner_company']
        is_admin = user_info['is_admin']
        
        # Parse query parameters
        query_params = event.get('queryStringParameters') or {}
        
        # Parse filter parameter (JSON object)
        filter_param = query_params.get('filter')
        job_filter = {}
        if filter_param:
            try:
                job_filter = json.loads(filter_param)
            except json.JSONDecodeError:
                return {
                    'statusCode': 400,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps({
                        'error': 'Invalid JSON in filter parameter'
                    })
                }
        
        # Parse pagination parameters
        number_of_jobs = int(query_params.get('numberOfJobs', '10'))
        offset = int(query_params.get('offset', '0'))
        
        # Validate parameters
        if number_of_jobs > 100:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'numberOfJobs cannot exceed 100'
                })
            }
        
        # Extract status filter if provided
        status_filter = job_filter.get('status')
        
        # Call GMC API
        gmc_client = GmcClient()
        
        # Admins can see all partners, others only see their own
        gmc_partner = None if is_admin else partner_company
        
        result = gmc_client.get_jobs(
            partner_company=gmc_partner,
            status_filter=status_filter,
            limit=number_of_jobs,
            offset=offset
        )
        
        # Apply additional client-side filtering if needed
        jobs = result['jobs']
        
        # Filter by other attributes if specified
        for key, value in job_filter.items():
            if key != 'status':  # status already handled by GMC API
                jobs = [job for job in jobs if job.get(key) == value]
        
        # Parse sort parameter (JSON array)
        sort_param = query_params.get('sort')
        if sort_param:
            try:
                sort_fields = json.loads(sort_param)
                if isinstance(sort_fields, list) and sort_fields:
                    # Simple sort by first field (could be enhanced)
                    sort_field = sort_fields[0]
                    if sort_field in ['drop_date', 'mailing_date', 'created_date']:
                        jobs.sort(key=lambda x: x.get(sort_field, ''))
                    elif sort_field in ['quantity', 'estimated_cost']:
                        jobs.sort(key=lambda x: x.get(sort_field, 0))
                    else:
                        jobs.sort(key=lambda x: str(x.get(sort_field, '')))
            except (json.JSONDecodeError, KeyError):
                # Invalid sort parameter, ignore it
                logger.warning(f"Invalid sort parameter: {sort_param}")
        
        # Build response
        response_body = {
            'jobs': jobs,
            'pagination': {
                'total_count': len(jobs),  # Note: This is filtered count, not total
                'numberOfJobs': number_of_jobs,
                'offset': offset,
                'has_more': result['pagination'].get('has_more', False)
            },
            'user_context': {
                'partner_company': partner_company,
                'is_admin': is_admin,
                'username': user_info['username']
            }
        }
        
        logger.info(f"Returning {len(jobs)} jobs for {user_info['username']}")
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(response_body)
        }
        
    except ValueError as e:
        logger.error(f"Authorization error: {str(e)}")
        return {
            'statusCode': 403,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'error': str(e)
            })
        }
        
    except GmcApiError as e:
        logger.error(f"GMC API error: {str(e)}")
        return {
            'statusCode': 502,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'error': 'Upstream service error'
            })
        }
        
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'error': 'Internal server error'
            })
        }