import json
import logging
import os
import urllib3
from typing import Dict, Any
from auth_utils import get_user_info

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get environment variables
GMC_API_URL = os.environ.get('GMC_API_URL', 'https://mock-gmc-api.example.com')
GMC_API_KEY = os.environ.get('GMC_API_KEY', 'mock-api-key')

# Create HTTP client
http = urllib3.PoolManager()

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Cancel a job with authorization check.
    Only C2M_Admins and C2M_Customer_Service can cancel jobs.
    """
    try:
        # Get user info from JWT
        user_info = get_user_info(event)
        
        # Check if user has permission to cancel jobs
        if not user_info.get('can_cancel_delete', False):
            return {
                'statusCode': 403,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Forbidden',
                    'message': 'Only C2M_Admins and C2M_Customer_Service can cancel jobs'
                })
            }
        
        # Extract job ID from path parameters
        job_id = event.get('pathParameters', {}).get('jobId')
        if not job_id:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Missing required parameter: jobId'
                })
            }
        
        logger.info(f"User {user_info['username']} cancelling job: {job_id}")
        
        # Parse request body
        body = {}
        if event.get('body'):
            try:
                body = json.loads(event['body'])
            except json.JSONDecodeError as e:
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
        
        # Call GMC API to cancel the job
        gmc_url = f"{GMC_API_URL}/jobs/{job_id}/cancel"
        
        try:
            response = http.request(
                'POST',
                gmc_url,
                headers={
                    'Content-Type': 'application/json',
                    'X-API-Key': GMC_API_KEY
                },
                body=json.dumps(body)
            )
            
            gmc_data = json.loads(response.data.decode('utf-8'))
            
            if response.status == 200:
                logger.info(f"Job {job_id} cancelled successfully by {user_info['username']}")
                
                # Add audit information
                result = {
                    **gmc_data,
                    'cancelled_by': user_info['username'],
                    'cancelled_by_role': 'admin' if user_info['is_admin'] else 'customer_service'
                }
                
                return {
                    'statusCode': 200,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps(result)
                }
            else:
                # Forward GMC API error
                return {
                    'statusCode': response.status,
                    'headers': {
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    },
                    'body': json.dumps(gmc_data)
                }
                
        except Exception as e:
            logger.error(f"Error calling GMC API: {str(e)}")
            return {
                'statusCode': 502,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'Bad Gateway',
                    'message': 'Error communicating with GMC API'
                })
            }
        
    except ValueError as e:
        logger.error(f"Authorization error: {str(e)}")
        return {
            'statusCode': 401,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({
                'error': 'Unauthorized',
                'message': str(e)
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
                'error': 'Internal server error',
                'message': str(e)
            })
        }