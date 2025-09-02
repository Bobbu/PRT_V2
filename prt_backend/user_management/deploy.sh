#!/bin/bash

# User Management Subsystem Deployment Script
# One-click deployment for Cognito and User Management API

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
STACK_NAME="${1:-PRT-UserManagement}"
ENVIRONMENT="${2:-dev}"
REGION="${3:-us-east-1}"
INITIAL_PARTNERS="${4:-prints_r_us,fastprint_solutions,quality_mail_co}"

echo -e "${GREEN}🚀 Deploying User Management Subsystem${NC}"
echo "Stack Name: $STACK_NAME"
echo "Environment: $ENVIRONMENT"
echo "Region: $REGION"
echo "Initial Partners: $INITIAL_PARTNERS"
echo ""

# Check if AWS CLI is configured
if ! aws sts get-caller-identity > /dev/null 2>&1; then
    echo -e "${RED}Error: AWS CLI not configured. Please run 'aws configure'${NC}"
    exit 1
fi

# Check if SAM CLI is installed
if ! command -v sam &> /dev/null; then
    echo -e "${RED}Error: SAM CLI not installed. Please install it first.${NC}"
    echo "Visit: https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-install.html"
    exit 1
fi

# Install Python dependencies for custom resource
echo -e "${YELLOW}📦 Installing Python dependencies...${NC}"
pip install -r requirements.txt -t .

# Build the SAM application
echo -e "${YELLOW}🔨 Building SAM application...${NC}"
sam build

# Deploy the stack
echo -e "${YELLOW}☁️  Deploying to AWS...${NC}"
sam deploy \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --capabilities CAPABILITY_NAMED_IAM \
    --parameter-overrides \
        Environment="$ENVIRONMENT" \
        InitialPartners="$INITIAL_PARTNERS" \
    --no-fail-on-empty-changeset \
    --resolve-s3

# Get stack outputs
echo -e "${GREEN}✅ Deployment complete!${NC}"
echo ""
echo -e "${YELLOW}📋 Stack Outputs:${NC}"
aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --query 'Stacks[0].Outputs[*].[OutputKey,OutputValue]' \
    --output table

# Save outputs to file for other systems
echo -e "${YELLOW}💾 Saving outputs to user-management-outputs.json...${NC}"
aws cloudformation describe-stacks \
    --stack-name "$STACK_NAME" \
    --region "$REGION" \
    --query 'Stacks[0].Outputs' \
    --output json > user-management-outputs.json

echo ""
echo -e "${GREEN}🎉 User Management Subsystem deployed successfully!${NC}"
echo ""
echo "Next steps:"
echo "1. Note the UserPoolId and UserPoolClientId for client configuration"
echo "2. The API URL is available at the UserManagementApiUrl output"
echo "3. Default admin user: 'admin' with password 'TempPass123!' (must be changed on first login)"
echo "4. Update your client application with these configuration values"