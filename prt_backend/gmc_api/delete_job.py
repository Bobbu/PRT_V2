import json
import logging
from typing import Dict, Any

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """
    Delete a job via GMC SOAP service
    
    This function wraps the GMC SOAP deleteJob operation.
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

        logger.info(f"Deleting job: {job_id}")
        
        # In a real implementation, this would call:
        # soap_client.service.deleteJob(jobId=job_id)
        # For now, we'll simulate the operation
        
        # Mock: Check if job exists and can be deleted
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
        
        if job_id.startswith('protected'):
            return {
                'statusCode': 403,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                },
                'body': json.dumps({
                    'error': f'Job {job_id} cannot be deleted - protected job'
                })
            }
        
        # Simulate successful deletion
        result = {
            'job_id': job_id,
            'status': 'deleted',
            'message': f'Job {job_id} has been permanently deleted',
            'timestamp': '2024-01-20T10:30:00Z'
        }
        
        logger.info(f"Job {job_id} deleted successfully")
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(result)
        }
        
    except Exception as e:
        logger.error(f"Error deleting job: {str(e)}")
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