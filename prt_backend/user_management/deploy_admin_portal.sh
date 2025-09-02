#!/bin/bash

# Deploy User Management Admin Portal
# Builds and deploys the standalone admin portal

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Deploying User Management Admin Portal${NC}"
echo ""

# Check if admin-portal directory exists
if [ ! -d "admin-portal" ]; then
    echo -e "${RED}Error: admin-portal directory not found${NC}"
    echo "Run this script from the user_management directory"
    exit 1
fi

cd admin-portal

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found in admin-portal${NC}"
    exit 1
fi

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install

# Check if .env.local exists
if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}⚠️  .env.local not found. Copying from example...${NC}"
    cp .env.local.example .env.local
    echo -e "${BLUE}📝 Please edit .env.local with your User Management subsystem outputs${NC}"
fi

# Build the application
echo -e "${YELLOW}🔨 Building application...${NC}"
npm run build

echo ""
echo -e "${GREEN}✅ Admin Portal built successfully!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Configure .env.local with your User Management subsystem outputs"
echo "2. Run 'npm run dev' for development (http://localhost:3001)"
echo "3. Run 'npm start' for production"
echo "4. Or deploy to S3/CloudFront using 'npm run export'"
echo ""
echo -e "${YELLOW}Configuration needed:${NC}"
echo "- NEXT_PUBLIC_USER_POOL_ID (from deployment outputs)"
echo "- NEXT_PUBLIC_USER_POOL_CLIENT_ID (from deployment outputs)"  
echo "- NEXT_PUBLIC_USER_MANAGEMENT_API_URL (from deployment outputs)"