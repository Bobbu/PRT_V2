"""
GMC API Lambda function for enabling/resuming jobs.
Maps to GMC SOAP operation: enable
"""

import json
import logging
from typing import Dict, Any, List
from mock_data import enable_job, get_job_by_id

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Lambda handler for PUT /jobs/enable endpoint.
    
    Body:
        job_ids: List of job IDs to enable/resume
        partner_company: Partner company for security filtering
        
    Returns:
        JSON response with success/failure status for each job
    """
    try:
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
        
        body = json.loads(event['body'])
        job_ids = body.get('job_ids', [])
        partner_company = body.get('partner_company')
        
        if not job_ids:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': 'job_ids is required and must not be empty'
                })
            }
        
        logger.info(f"Enabling jobs {job_ids} for partner: {partner_company}")
        
        # Process each job
        results = []
        for job_id in job_ids:
            result = enable_job(job_id, partner_company)
            results.append({
                'job_id': job_id,
                'success': result['success'],
                'message': result['message']
            })
        
        # Count successes and failures
        successes = [r for r in results if r['success']]
        failures = [r for r in results if not r['success']]
        
        response_body = {
            'results': results,
            'summary': {
                'total_requested': len(job_ids),
                'successful': len(successes),
                'failed': len(failures)
            }
        }
        
        # Return 207 Multi-Status if there were any failures
        status_code = 200 if len(failures) == 0 else 207
        
        return {
            'statusCode': status_code,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(response_body)
        }
        
    except json.JSONDecodeError:
        logger.error("Invalid JSON in request body")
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