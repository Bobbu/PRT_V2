#!/bin/bash

# Test runner with configuration
# Usage: ./run_tests.sh [config_file]

CONFIG_FILE="${1:-user-management-outputs.json}"

if [ ! -f "$CONFIG_FILE" ]; then
    echo "❌ Configuration file not found: $CONFIG_FILE"
    echo "Expected outputs from CloudFormation deployment"
    echo "Usage: ./run_tests.sh [config_file]"
    exit 1
fi

# Extract configuration from CloudFormation outputs
export USER_POOL_ID=$(jq -r '.[] | select(.OutputKey=="UserPoolId") | .OutputValue' "$CONFIG_FILE")
export CLIENT_ID=$(jq -r '.[] | select(.OutputKey=="UserPoolClientId") | .OutputValue' "$CONFIG_FILE")
export API_URL=$(jq -r '.[] | select(.OutputKey=="UserManagementApiUrl") | .OutputValue' "$CONFIG_FILE")

# Validate configuration
if [ -z "$USER_POOL_ID" ] || [ "$USER_POOL_ID" == "null" ]; then
    echo "❌ Could not find UserPoolId in $CONFIG_FILE"
    exit 1
fi

if [ -z "$CLIENT_ID" ] || [ "$CLIENT_ID" == "null" ]; then
    echo "❌ Could not find UserPoolClientId in $CONFIG_FILE"
    exit 1
fi

if [ -z "$API_URL" ] || [ "$API_URL" == "null" ]; then
    echo "❌ Could not find UserManagementApiUrl in $CONFIG_FILE"
    exit 1
fi

echo "🔧 Configuration loaded from $CONFIG_FILE:"
echo "   User Pool ID: $USER_POOL_ID"
echo "   Client ID: $CLIENT_ID"
echo "   API URL: $API_URL"
echo ""

# Run the tests
./test_api.sh