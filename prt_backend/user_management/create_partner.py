"""
Create a new partner company with groups
Only system admins can create partners
"""
import json
import os
import boto3
from auth_utils import get_user_context, response


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """Create a new partner with owner, managers, and team_members groups"""
    
    # Debug: Log the event for troubleshooting
    print(f"Event: {json.dumps(event)}")
    print(f"ADMIN_GROUP_NAME env var: {os.environ.get('ADMIN_GROUP_NAME', 'NOT SET')}")
    
    # Extract user context
    user_context = get_user_context(event)
    
    # Debug: Log user context
    print(f"User context: {json.dumps(user_context)}")
    
    # Only admins can create partners
    if not user_context['is_admin']:
        print(f"User is not admin, returning 403")
        return response(403, {
            'error': 'Forbidden',
            'message': f'Only system administrators can create partners. User context: {user_context}'
        })
    
    print(f"User is admin, proceeding with partner creation")
    
    # Parse request body
    try:
        body = json.loads(event['body'])
        partner_id = body['partner_id'].lower().replace(' ', '_')
        partner_name = body['partner_name']
        owner_email = body['owner_email']
        owner_name = body.get('owner_name', '')
        print(f"Parsed body - partner_id: {partner_id}, partner_name: {partner_name}")
    except (KeyError, json.JSONDecodeError) as e:
        print(f"Failed to parse body: {str(e)}")
        return response(400, {
            'error': 'Bad Request',
            'message': f'Invalid request body: {str(e)}'
        })
    
    user_pool_id = os.environ['USER_POOL_ID']
    print(f"User pool ID: {user_pool_id}")
    
    try:
        # Create partner groups
        groups = [
            {
                'name': f'{partner_id}_owner',
                'description': f'Owner of {partner_name}',
                'precedence': 10
            },
            {
                'name': f'{partner_id}_managers',
                'description': f'Managers of {partner_name}',
                'precedence': 20
            },
            {
                'name': f'{partner_id}_team_members',
                'description': f'Team members of {partner_name}',
                'precedence': 30
            }
        ]
        
        created_groups = []
        for group in groups:
            try:
                print(f"Creating group: {group['name']}")
                cognito.create_group(
                    GroupName=group['name'],
                    UserPoolId=user_pool_id,
                    Description=group['description'],
                    Precedence=group['precedence']
                )
                created_groups.append(group['name'])
                print(f"Successfully created group: {group['name']}")
            except cognito.exceptions.GroupExistsException:
                # Group already exists, that's fine
                print(f"Group already exists: {group['name']}")
                created_groups.append(group['name'])
        
        # Create owner user if email provided
        owner_username = None
        if owner_email:
            owner_username = owner_email.split('@')[0].lower().replace('.', '_')
            print(f"Creating owner user: {owner_username} with email: {owner_email}")
            
            try:
                # Create user
                print(f"Calling admin_create_user for {owner_username}")
                cognito.admin_create_user(
                    UserPoolId=user_pool_id,
                    Username=owner_username,
                    UserAttributes=[
                        {'Name': 'email', 'Value': owner_email},
                        {'Name': 'email_verified', 'Value': 'true'},
                        {'Name': 'custom:partner_company', 'Value': partner_id},
                        {'Name': 'custom:role', 'Value': 'owner'}
                    ],
                    DesiredDeliveryMediums=['EMAIL']
                    # MessageAction omitted - will send welcome email by default
                )
                
                print(f"User {owner_username} created successfully")
                
                # Add to owner group
                print(f"Adding {owner_username} to group {partner_id}_owner")
                cognito.admin_add_user_to_group(
                    UserPoolId=user_pool_id,
                    Username=owner_username,
                    GroupName=f'{partner_id}_owner'
                )
                print(f"User {owner_username} added to owner group")
            except cognito.exceptions.UsernameExistsException:
                print(f"User already exists: {owner_username}")
                return response(409, {
                    'error': 'Conflict',
                    'message': f'User {owner_username} already exists'
                })
        
        print(f"About to return success response - groups created: {created_groups}, owner: {owner_username}")
        result = response(201, {
            'partner_id': partner_id,
            'partner_name': partner_name,
            'groups_created': created_groups,
            'owner_username': owner_username,
            'message': f'Partner {partner_name} created successfully'
        })
        print(f"Response to return: {json.dumps(result)}")
        return result
        
    except Exception as e:
        print(f"Exception occurred: {str(e)}")
        return response(500, {
            'error': 'Internal Server Error',
            'message': str(e)
        })