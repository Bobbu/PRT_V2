"""
GMC API Lambda function for retrieving jobs.
Maps to GMC SOAP operations: getIdentifiers + getAttributes
"""

import json
import logging
from typing import Dict, Any
from mock_data import get_jobs_for_partner

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for GET /jobs endpoint.
    
    Query Parameters:
        partner_company: Filter jobs by partner company
        status: Filter jobs by status (PENDING_APPROVAL, IN_PRODUCTION, COMPLETED)
        limit: Maximum number of jobs to return (default: 10)
        offset: Number of jobs to skip for pagination (default: 0)
        
    Returns:
        JSON response with jobs list and pagination info
    """
    try:
        # Parse query parameters
        query_params = event.get('queryStringParameters') or {}
        
        partner_company = query_params.get('partner_company')
        status_filter = query_params.get('status')
        limit = int(query_params.get('limit', '10'))
        offset = int(query_params.get('offset', '0'))
        
        logger.info(f"Getting jobs for partner: {partner_company}, status: {status_filter}")
        
        # Validate parameters
        if limit > 100:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Limit cannot exceed 100'
                })
            }
        
        # Get jobs from mock data
        result = get_jobs_for_partner(
            partner_company=partner_company,
            status_filter=status_filter,
            limit=limit,
            offset=offset
        )
        
        # Format response
        response_body = {
            'jobs': result['jobs'],
            'pagination': {
                'total_count': result['total_count'],
                'limit': limit,
                'offset': offset,
                'has_more': result['has_more']
            }
        }
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(response_body)
        }
        
    except ValueError as e:
        logger.error(f"Invalid parameter: {str(e)}")
        return {
            'statusCode': 400,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'error': f'Invalid parameter: {str(e)}'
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