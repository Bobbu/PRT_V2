"""
Delete a user from the system
"""
import os
import boto3
from auth_utils import get_user_context, can_manage_user, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """Delete a user from Cognito"""
    
    # Extract user context
    user_context = get_user_context(event)
    
    # Get username from path
    username = event['pathParameters']['username']
    
    # Prevent self-deletion
    if username == user_context['username']:
        return response(400, {
            'error': 'Bad Request',
            'message': 'Cannot delete your own account'
        })
    
    user_pool_id = os.environ['USER_POOL_ID']
    
    try:
        # Get user details to check permissions
        user_data = cognito.admin_get_user(
            UserPoolId=user_pool_id,
            Username=username
        )
        
        attributes = {attr['Name']: attr['Value'] for attr in user_data.get('UserAttributes', [])}
        user_partner = attributes.get('custom:partner_company')
        user_role = attributes.get('custom:role')
        
        # Check permissions
        if not can_manage_user(user_context, user_partner):
            return response(403, {
                'error': 'Forbidden',
                'message': 'You do not have permission to delete this user'
            })
        
        # Additional check: only owners can delete managers
        if not user_context['is_admin']:
            if user_role in ['owner', 'managers']:
                user_partner_check = user_context['partner_company']
                if f"{user_partner_check}_owner" not in user_context['groups']:
                    return response(403, {
                        'error': 'Forbidden',
                        'message': 'Only partner owners can delete managers'
                    })
        
        # Delete the user
        cognito.admin_delete_user(
            UserPoolId=user_pool_id,
            Username=username
        )
        
        return response(200, {
            'username': username,
            'message': f'User {username} deleted successfully'
        })
        
    except cognito.exceptions.UserNotFoundException:
        return response(404, {
            'error': 'Not Found',
            'message': f'User {username} not found'
        })
    except Exception as e:
        return response(500, {
            'error': 'Internal Server Error',
            'message': str(e)
        })