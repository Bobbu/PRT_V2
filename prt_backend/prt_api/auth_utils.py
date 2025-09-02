"""
Simple authentication utilities for PRT API.
Uses API Gateway Cognito User Pool Authorizer for JWT validation.
"""

import logging
from typing import List, Optional

logger = logging.getLogger()
logger.setLevel(logging.INFO)

def extract_partner_company(groups: List[str]) -> Optional[str]:
    """
    Extract partner company from Cognito group memberships.
    
    Args:
        groups: List of group names from JWT claims
        
    Returns:
        Partner company prefix or None for C2M_Admins
        
    Examples:
        ['prints_r_us_managers'] -> 'prints_r_us'
        ['fastprint_solutions_team_members'] -> 'fastprint_solutions'
        ['C2M_Admins'] -> None (can see all partners)
    """
    if not groups:
        raise ValueError("User has no group memberships")
    
    # C2M Admins and Customer Service can see all partners
    if 'C2M_Admins' in groups or 'C2M_Customer_Service' in groups:
        return None
    
    # Extract partner prefix from group names
    partner_companies = set()
    for group in groups:
        if group.endswith(('_owner', '_managers', '_team_members')):
            # Extract everything before the role suffix
            parts = group.split('_')
            if len(parts) >= 3:  # At least company_part_role
                # Join all parts except the last one (role)
                partner_prefix = '_'.join(parts[:-1])
                partner_companies.add(partner_prefix)
    
    if not partner_companies:
        raise ValueError("User is not member of any partner company groups")
    
    if len(partner_companies) > 1:
        logger.warning(f"User belongs to multiple partners: {partner_companies}")
        # For now, just use the first one. In production, this might be an error
        return list(partner_companies)[0]
    
    return list(partner_companies)[0]

def get_user_info(event):
    """
    Extract user information from API Gateway Cognito authorizer context.
    
    Args:
        event: Lambda event with Cognito authorizer context
        
    Returns:
        Dictionary with user info and partner company
    """
    # Extract claims from Cognito User Pool Authorizer
    claims = event.get('requestContext', {}).get('authorizer', {}).get('claims', {})
    
    if not claims:
        raise ValueError("No authorization claims found")
    
    # Parse groups from claims
    groups_str = claims.get('cognito:groups', '')
    groups = [g.strip() for g in groups_str.split(',') if g.strip()] if groups_str else []
    
    # Extract partner company
    partner_company = extract_partner_company(groups)
    
    user_info = {
        'user_id': claims.get('sub'),
        'username': claims.get('cognito:username'),
        'email': claims.get('email'),
        'groups': groups,
        'partner_company': partner_company,
        'is_admin': 'C2M_Admins' in groups,
        'can_cancel_delete': 'C2M_Admins' in groups or 'C2M_Customer_Service' in groups
    }
    
    logger.info(f"User: {user_info['username']}, Partner: {partner_company}, Groups: {groups}")
    
    return user_info