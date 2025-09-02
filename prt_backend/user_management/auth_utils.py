"""
Shared authentication and authorization utilities for User Management subsystem
"""
import json
import os
import boto3
from typing import Dict, List, Optional


def get_user_context(event: dict) -> Dict:
    """Extract user context from JWT claims with fallback to direct Cognito query"""
    try:
        claims = event['requestContext']['authorizer']['claims']
        username = claims.get('cognito:username')
        email = claims.get('email')
        
        # Try to get groups from JWT claims first
        groups_claim = claims.get('cognito:groups', '[]')
        
        # Handle different formats that API Gateway might send
        if isinstance(groups_claim, str):
            try:
                # Try to parse as JSON array
                groups = json.loads(groups_claim)
            except json.JSONDecodeError:
                # If it's not valid JSON, treat it as a single group name
                groups = [groups_claim] if groups_claim and groups_claim != '[]' else []
        elif isinstance(groups_claim, list):
            # Already a list
            groups = groups_claim
        else:
            groups = []
        
        # If no groups in JWT, query Cognito directly
        if not groups and username:
            groups = get_user_groups_from_cognito(username)
        
        return {
            'username': username,
            'email': email,
            'groups': groups,
            'is_admin': os.environ['ADMIN_GROUP_NAME'] in groups,
            'partner_company': extract_partner_from_groups(groups)
        }
    except (KeyError, json.JSONDecodeError):
        return {
            'username': None,
            'email': None,
            'groups': [],
            'is_admin': False,
            'partner_company': None
        }


def get_user_groups_from_cognito(username: str) -> List[str]:
    """Query Cognito directly to get user's groups"""
    try:
        cognito = boto3.client('cognito-idp')
        response = cognito.admin_list_groups_for_user(
            UserPoolId=os.environ['USER_POOL_ID'],
            Username=username
        )
        return [group['GroupName'] for group in response.get('Groups', [])]
    except Exception as e:
        print(f"Failed to get groups for user {username}: {str(e)}")
        return []


def extract_partner_from_groups(groups: List[str]) -> Optional[str]:
    """Extract partner company from user groups"""
    admin_group = os.environ.get('ADMIN_GROUP_NAME', 'C2M_Admins')
    
    # Skip admin group
    partner_groups = [g for g in groups if g != admin_group]
    
    if not partner_groups:
        return None
    
    # Partner groups follow pattern: <partner>_owner, <partner>_managers, <partner>_team_members
    for group in partner_groups:
        if '_' in group:
            return group.rsplit('_', 1)[0]
    
    return None


def is_partner_owner(groups: List[str], partner: str) -> bool:
    """Check if user is owner of specified partner"""
    return f"{partner}_owner" in groups


def is_partner_manager(groups: List[str], partner: str) -> bool:
    """Check if user is manager of specified partner"""
    return f"{partner}_managers" in groups or is_partner_owner(groups, partner)


def can_manage_user(user_context: Dict, target_partner: str) -> bool:
    """Check if user can manage users for target partner"""
    if user_context['is_admin']:
        return True
    
    user_partner = user_context['partner_company']
    if user_partner != target_partner:
        return False
    
    return is_partner_manager(user_context['groups'], user_partner)


def response(status_code: int, body: Dict) -> Dict:
    """Create API Gateway response"""
    return {
        'statusCode': status_code,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        },
        'body': json.dumps(body)
    }