"""
List all partner companies
Admins see all partners, others see only their own
"""
import os
import boto3
from auth_utils import get_user_context, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """List partner companies based on user permissions"""
    
    # Extract user context
    user_context = get_user_context(event)
    user_pool_id = os.environ['USER_POOL_ID']
    admin_group = os.environ['ADMIN_GROUP_NAME']
    
    try:
        # Get all groups
        paginator = cognito.get_paginator('list_groups')
        all_groups = []
        
        for page in paginator.paginate(UserPoolId=user_pool_id):
            all_groups.extend(page['Groups'])
        
        # Extract partner companies from groups
        partners = {}
        for group in all_groups:
            group_name = group['GroupName']
            
            # Skip admin group
            if group_name == admin_group:
                continue
            
            # Parse partner groups
            if '_' in group_name:
                partner_id, role = group_name.rsplit('_', 1)
                
                if partner_id not in partners:
                    partners[partner_id] = {
                        'partner_id': partner_id,
                        'groups': {},
                        'user_counts': {}
                    }
                
                partners[partner_id]['groups'][role] = group_name
                
                # Get user count for each group
                try:
                    users_in_group = cognito.list_users_in_group(
                        UserPoolId=user_pool_id,
                        GroupName=group_name,
                        Limit=1
                    )
                    # For now, just indicate if group has users
                    partners[partner_id]['user_counts'][role] = len(users_in_group.get('Users', [])) > 0
                except:
                    partners[partner_id]['user_counts'][role] = False
        
        # Filter based on user permissions
        if user_context['is_admin']:
            # Admins see all partners
            result = list(partners.values())
        elif user_context['partner_company']:
            # Non-admins see only their partner
            user_partner = user_context['partner_company']
            result = [partners[user_partner]] if user_partner in partners else []
        else:
            # No partner association
            result = []
        
        # Add partner display names (convert underscore to spaces and title case)
        for partner in result:
            partner['display_name'] = partner['partner_id'].replace('_', ' ').title()
        
        return response(200, {
            'partners': result,
            'count': len(result),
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