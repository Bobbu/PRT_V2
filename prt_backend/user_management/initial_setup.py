"""
Custom resource handler for initial Cognito setup
Creates initial partner groups on stack creation
"""
import json
import boto3
import urllib3

# cfnresponse is provided by Lambda runtime for custom resources
try:
    import cfnresponse
except ImportError:
    # For local testing, create a mock cfnresponse
    class cfnresponse:
        SUCCESS = "SUCCESS"
        FAILED = "FAILED"
        
        @staticmethod
        def send(event, context, responseStatus, responseData, physicalResourceId=None):
            print(f"CFN Response: {responseStatus} - {responseData}")
            if not event.get('ResponseURL'):
                return
            
            http = urllib3.PoolManager()
            response_body = json.dumps({
                'Status': responseStatus,
                'Reason': responseData.get('Message', ''),
                'PhysicalResourceId': physicalResourceId or 'CustomResource',
                'StackId': event.get('StackId', ''),
                'RequestId': event.get('RequestId', ''),
                'LogicalResourceId': event.get('LogicalResourceId', ''),
                'Data': responseData
            })
            
            try:
                response = http.request(
                    'PUT',
                    event['ResponseURL'],
                    body=response_body,
                    headers={'content-type': ''}
                )
                print(f"Response status: {response.status}")
            except Exception as e:
                print(f"Error sending response: {e}")


cognito = boto3.client('cognito-idp')


def handler(event, context):
    """Handle CloudFormation custom resource lifecycle events"""
    
    request_type = event['RequestType']
    properties = event['ResourceProperties']
    
    user_pool_id = properties['UserPoolId']
    admin_group = properties['AdminGroupName']
    initial_partners = properties.get('InitialPartners', [])
    
    try:
        if request_type == 'Create':
            # Create initial partner groups
            created_groups = []
            
            for partner_id in initial_partners:
                partner_id = partner_id.strip().lower().replace(' ', '_')
                if not partner_id:
                    continue
                
                roles = ['owner', 'managers', 'team_members']
                precedences = {'owner': 10, 'managers': 20, 'team_members': 30}
                
                for role in roles:
                    group_name = f"{partner_id}_{role}"
                    try:
                        cognito.create_group(
                            GroupName=group_name,
                            UserPoolId=user_pool_id,
                            Description=f"{role.title()} of {partner_id.replace('_', ' ').title()}",
                            Precedence=precedences[role]
                        )
                        created_groups.append(group_name)
                        print(f"Created group: {group_name}")
                    except cognito.exceptions.GroupExistsException:
                        print(f"Group already exists: {group_name}")
                        created_groups.append(group_name)
                    except Exception as e:
                        print(f"Error creating group {group_name}: {str(e)}")
            
            # Create a demo admin user (optional)
            try:
                admin_username = 'admin'
                cognito.admin_create_user(
                    UserPoolId=user_pool_id,
                    Username=admin_username,
                    UserAttributes=[
                        {'Name': 'email', 'Value': 'admin@example.com'},
                        {'Name': 'email_verified', 'Value': 'true'}
                    ],
                    TemporaryPassword='TempPass123!',
                    MessageAction='SUPPRESS'
                )
                
                # Add to admin group
                cognito.admin_add_user_to_group(
                    UserPoolId=user_pool_id,
                    Username=admin_username,
                    GroupName=admin_group
                )
                print(f"Created admin user: {admin_username}")
            except cognito.exceptions.UsernameExistsException:
                print("Admin user already exists")
            except Exception as e:
                print(f"Error creating admin user: {str(e)}")
            
            cfnresponse.send(event, context, cfnresponse.SUCCESS, {
                'Message': f'Created {len(created_groups)} groups',
                'Groups': created_groups
            })
        
        elif request_type == 'Update':
            # Handle updates if needed
            cfnresponse.send(event, context, cfnresponse.SUCCESS, {
                'Message': 'Update completed'
            })
        
        elif request_type == 'Delete':
            # Clean up is handled by CloudFormation deleting the resources
            cfnresponse.send(event, context, cfnresponse.SUCCESS, {
                'Message': 'Delete completed'
            })
        
    except Exception as e:
        print(f"Error: {str(e)}")
        cfnresponse.send(event, context, cfnresponse.FAILED, {
            'Message': str(e)
        })