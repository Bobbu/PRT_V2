"""
List users based on permissions
Admins see all users, partner users see only their team
"""
import os
import boto3
from auth_utils import get_user_context, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """List users based on user permissions"""
    
    # Extract user context
    user_context = get_user_context(event)
    user_pool_id = os.environ['USER_POOL_ID']
    
    # Get query parameters
    query_params = event.get('queryStringParameters', {}) or {}
    partner_filter = query_params.get('partner')
    role_filter = query_params.get('role')
    
    try:
        users = []
        
        if user_context['is_admin']:
            # Admins can see all users or filter by partner
            if partner_filter:
                # Get users from specific partner groups
                for role in ['owner', 'managers', 'team_members']:
                    if role_filter and role != role_filter:
                        continue
                    
                    group_name = f"{partner_filter}_{role}"
                    try:
                        group_users = cognito.list_users_in_group(
                            UserPoolId=user_pool_id,
                            GroupName=group_name
                        )
                        for user in group_users.get('Users', []):
                            users.append(format_user(user, partner_filter, role))
                    except cognito.exceptions.ResourceNotFoundException:
                        # Group doesn't exist, skip
                        pass
            else:
                # Get all users
                paginator = cognito.get_paginator('list_users')
                for page in paginator.paginate(UserPoolId=user_pool_id):
                    for user in page['Users']:
                        users.append(format_user(user))
        
        elif user_context['partner_company']:
            # Partner users see only their team
            partner = user_context['partner_company']
            
            for role in ['owner', 'managers', 'team_members']:
                if role_filter and role != role_filter:
                    continue
                
                group_name = f"{partner}_{role}"
                try:
                    group_users = cognito.list_users_in_group(
                        UserPoolId=user_pool_id,
                        GroupName=group_name
                    )
                    for user in group_users.get('Users', []):
                        users.append(format_user(user, partner, role))
                except cognito.exceptions.ResourceNotFoundException:
                    # Group doesn't exist, skip
                    pass
        
        return response(200, {
            'users': users,
            'count': len(users),
            'filters': {
                'partner': partner_filter,
                'role': role_filter
            },
            'user_context': {
                'is_admin': user_context['is_admin'],
                'partner': user_context['partner_company']
            }
        })
        
    except Exception as e:
        return response(500, {
            'error': 'Internal Server Error',
            'message': str(e)
        })


def format_user(user_data, partner=None, role=None):
    """Format user data for response"""
    attributes = {attr['Name']: attr['Value'] for attr in user_data.get('Attributes', [])}
    
    return {
        'username': user_data['Username'],
        'email': attributes.get('email'),
        'email_verified': attributes.get('email_verified') == 'true',
        'partner_company': partner or attributes.get('custom:partner_company'),
        'role': role or attributes.get('custom:role'),
        'status': user_data.get('UserStatus'),
        'created': user_data.get('UserCreateDate').isoformat() if user_data.get('UserCreateDate') else None,
        'modified': user_data.get('UserLastModifiedDate').isoformat() if user_data.get('UserLastModifiedDate') else None,
        'enabled': user_data.get('Enabled', True)
    }