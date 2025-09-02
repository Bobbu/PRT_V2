"""
Update user attributes or group membership
"""
import json
import os
import boto3
from auth_utils import get_user_context, can_manage_user, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """Update user attributes or role"""
    
    # Extract user context
    user_context = get_user_context(event)
    
    # Get username from path
    username = event['pathParameters']['username']
    
    # Parse request body
    try:
        body = json.loads(event['body'])
        new_role = body.get('role')
        new_email = body.get('email')
        enable = body.get('enable')
        disable = body.get('disable')
    except (KeyError, json.JSONDecodeError) as e:
        return response(400, {
            'error': 'Bad Request',
            'message': f'Invalid request body: {str(e)}'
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
        current_role = attributes.get('custom:role')
        
        # Check permissions
        if not can_manage_user(user_context, user_partner):
            return response(403, {
                'error': 'Forbidden',
                'message': 'You do not have permission to update this user'
            })
        
        updates_made = []
        
        # Update email if provided
        if new_email and new_email != attributes.get('email'):
            cognito.admin_update_user_attributes(
                UserPoolId=user_pool_id,
                Username=username,
                UserAttributes=[
                    {'Name': 'email', 'Value': new_email}
                ]
            )
            updates_made.append(f"Email updated to {new_email}")
        
        # Update role if provided
        if new_role and new_role != current_role:
            # Remove from old group
            if current_role:
                old_group = f"{user_partner}_{current_role}"
                try:
                    cognito.admin_remove_user_from_group(
                        UserPoolId=user_pool_id,
                        Username=username,
                        GroupName=old_group
                    )
                except:
                    pass
            
            # Add to new group
            new_group = f"{user_partner}_{new_role}"
            cognito.admin_add_user_to_group(
                UserPoolId=user_pool_id,
                Username=username,
                GroupName=new_group
            )
            
            # Update custom attribute
            cognito.admin_update_user_attributes(
                UserPoolId=user_pool_id,
                Username=username,
                UserAttributes=[
                    {'Name': 'custom:role', 'Value': new_role}
                ]
            )
            updates_made.append(f"Role changed from {current_role} to {new_role}")
        
        # Enable/disable user
        if enable:
            cognito.admin_enable_user(
                UserPoolId=user_pool_id,
                Username=username
            )
            updates_made.append("User enabled")
        elif disable:
            cognito.admin_disable_user(
                UserPoolId=user_pool_id,
                Username=username
            )
            updates_made.append("User disabled")
        
        return response(200, {
            'username': username,
            'updates': updates_made,
            'message': f'User {username} updated successfully'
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