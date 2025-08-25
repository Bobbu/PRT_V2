"""
PRT API Lambda function for resuming jobs.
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
    Lambda handler for PUT /jobs endpoint (resume jobs).
    
    Body:
        jobIdsToResume: JSON array of job IDs to resume
        
    Returns:
        JSON response with success/failure status for each job
    """
    try:
        # Get user info from Cognito authorizer
        user_info = get_user_info(event)
        partner_company = user_info['partner_company']
        is_admin = user_info['is_admin']
        
        # Parse request body
        if not event.get('body'):
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Request body is required'
                })
            }
        
        try:
            body = json.loads(event['body'])
        except json.JSONDecodeError:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Invalid JSON in request body'
                })
            }
        
        # Extract job IDs to resume
        job_ids_to_resume = body.get('jobIdsToResume', [])
        
        if not job_ids_to_resume:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'jobIdsToResume is required and must not be empty'
                })
            }
        
        if not isinstance(job_ids_to_resume, list):
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'jobIdsToResume must be an array'
                })
            }
        
        # Limit batch size
        if len(job_ids_to_resume) > 50:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Cannot resume more than 50 jobs at once'
                })
            }
        
        logger.info(f"User {user_info['username']} resuming {len(job_ids_to_resume)} jobs")
        
        # Call GMC API
        gmc_client = GmcClient()
        
        # For non-admins, pass partner company for security filtering
        gmc_partner = None if is_admin else partner_company
        
        result = gmc_client.enable_jobs(
            job_ids=job_ids_to_resume,
            partner_company=gmc_partner
        )
        
        # Build response with additional context
        response_body = {
            'message': f'Resume operation completed for {len(job_ids_to_resume)} jobs',
            'results': result.get('results', []),
            'summary': result.get('summary', {}),
            'user_context': {
                'partner_company': partner_company,
                'is_admin': is_admin,
                'username': user_info['username']
            }
        }
        
        # Count successes and failures for logging
        summary = result.get('summary', {})
        successful = summary.get('successful', 0)
        failed = summary.get('failed', 0)
        
        logger.info(f"Resume operation: {successful} successful, {failed} failed")
        
        # Return 207 Multi-Status if there were any failures, 200 if all succeeded
        status_code = 200 if failed == 0 else 207
        
        return {
            'statusCode': status_code,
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