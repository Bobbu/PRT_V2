"""
Create a new user
Admins can create users for any partner
Partner owners/managers can create users for their partner only
"""
import json
import os
import boto3
from auth_utils import get_user_context, can_manage_user, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """Create a new user and assign to appropriate group"""
    
    # Extract user context
    user_context = get_user_context(event)
    
    # Parse request body
    try:
        body = json.loads(event['body'])
        email = body['email']
        role = body['role']  # owner, managers, or team_members
        partner_id = body['partner_id']
        send_invite = body.get('send_invite', True)
        temporary_password = body.get('temporary_password')
    except (KeyError, json.JSONDecodeError) as e:
        return response(400, {
            'error': 'Bad Request',
            'message': f'Invalid request body: {str(e)}'
        })
    
    # Check permissions
    if not can_manage_user(user_context, partner_id):
        return response(403, {
            'error': 'Forbidden',
            'message': 'You do not have permission to create users for this partner'
        })
    
    # Partner managers can only create team members, not other managers or owners
    if not user_context['is_admin']:
        if role in ['owner', 'managers']:
            user_partner = user_context['partner_company']
            if f"{user_partner}_owner" not in user_context['groups']:
                return response(403, {
                    'error': 'Forbidden',
                    'message': 'Only partner owners can create managers'
                })
    
    user_pool_id = os.environ['USER_POOL_ID']
    username = email.split('@')[0].lower().replace('.', '_')
    
    try:
        # Create user attributes
        user_attributes = [
            {'Name': 'email', 'Value': email},
            {'Name': 'email_verified', 'Value': 'true'},
            {'Name': 'custom:partner_company', 'Value': partner_id},
            {'Name': 'custom:role', 'Value': role}
        ]
        
        # Create user
        create_params = {
            'UserPoolId': user_pool_id,
            'Username': username,
            'UserAttributes': user_attributes,
            'DesiredDeliveryMediums': ['EMAIL'] if send_invite else []
        }
        
        if send_invite:
            create_params['MessageAction'] = 'SEND'
        else:
            create_params['MessageAction'] = 'SUPPRESS'
            if temporary_password:
                create_params['TemporaryPassword'] = temporary_password
        
        user_response = cognito.admin_create_user(**create_params)
        
        # Add user to appropriate group
        group_name = f"{partner_id}_{role}"
        cognito.admin_add_user_to_group(
            UserPoolId=user_pool_id,
            Username=username,
            GroupName=group_name
        )
        
        return response(201, {
            'username': username,
            'email': email,
            'partner_id': partner_id,
            'role': role,
            'group': group_name,
            'status': user_response['User']['UserStatus'],
            'message': f'User {username} created successfully'
        })
        
    except cognito.exceptions.UsernameExistsException:
        return response(409, {
            'error': 'Conflict',
            'message': f'User {username} already exists'
        })
    except Exception as e:
        return response(500, {
            'error': 'Internal Server Error',
            'message': str(e)
        })