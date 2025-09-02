import json
import logging
from typing import Dict, Any

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Cancel a job via GMC SOAP service
    
    This function wraps the GMC SOAP cancelJob operation.
    In real implementation, this would call the actual SOAP service.
    """
    try:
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

        logger.info(f"Cancelling job: {job_id}")
        
        # Parse request body for any additional parameters
        body = {}
        if event.get('body'):
            try:
                body = json.loads(event['body'])
            except json.JSONDecodeError:
                pass
        
        # In a real implementation, this would call:
        # soap_client.service.cancelJob(jobId=job_id, ...)
        # For now, we'll simulate the operation
        
        # Mock: Check if job exists and can be cancelled
        if job_id.startswith('invalid'):
            return {
                'statusCode': 404,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': f'Job {job_id} not found'
                })
            }
        
        if job_id.startswith('completed'):
            return {
                'statusCode': 409,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': f'Job {job_id} cannot be cancelled - already completed'
                })
            }
        
        # Simulate successful cancellation
        result = {
            'job_id': job_id,
            'status': 'cancelled',
            'message': f'Job {job_id} has been successfully cancelled',
            'timestamp': '2024-01-20T10:30:00Z'
        }
        
        logger.info(f"Job {job_id} cancelled successfully")
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(result)
        }
        
    except Exception as e:
        logger.error(f"Error cancelling job: {str(e)}")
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