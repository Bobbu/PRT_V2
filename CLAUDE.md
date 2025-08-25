# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PRT V2 is a replacement application for GMC's retiring paWeb.war web application, providing printing partners with a modern interface to manage their print jobs. The application consists of two main components that should be built in specific directories:

- **NextJS Client App**: Must be built in `prt_client/` folder
- **AWS Backend Services**: Must be built in `prt_backend/` folder

## Architecture

The system implements a two-layer API architecture to eliminate SOAP complexity:

### GMC API Layer (Internal)
- Complete REST wrapper over GMC's SOAP WSDL service
- Handles SOAP authentication, XML parsing, and error translation
- Located in `prt_backend/gmc_api/`
- Implemented as AWS Lambda functions (Python 3.10)
- Provides clean REST endpoints for internal consumption

### PRT API Layer (Public)
- Business logic layer for printing partners
- Calls GMC API internally via REST
- Implements partner-specific filtering and permissions
- Integrates with AWS Cognito for user management
- Located in `prt_backend/prt_api/`
- Deployed via AWS API Gateway + Lambda

### User Management
Uses AWS Cognito with hierarchical group structure:
- `C2M_Admins`: System administrators
- `<partner_prefix>_owner`: Single owner per partner
- `<partner_prefix>_managers`: Can manage team members
- `<partner_prefix>_team_members`: Regular users

### Key API Endpoints

**PRT API (Public)**:
- `GET /jobs` - List jobs with filtering/sorting
- `PUT /jobs` - Resume jobs in bulk

**GMC API (Internal)**:
- `GET /jobs` → `getIdentifiers` + `getAttributes`
- `PUT /jobs/{id}/enable` → `enable`
- `PUT /jobs/{id}/disable` → `disable`
- `POST /jobs` → `submitJob_String`
- `DELETE /jobs/{id}` → `cancelJob`

## Development Notes

### Folder Structure Requirements
- Remove and replace `prt_client/` and `prt_backend/` folders if build tools would nest them deeper
- NextJS client must be directly in `prt_client/`
- Lambda functions must be directly in `prt_backend/`

### GMC Integration
- SOAP endpoint names in documentation are abstract - use actual WSDL operations
- Full WSDL available at `docs/requirements/gmc.wsdl`
- No business logic should directly handle SOAP - always use GMC API layer

### Security Requirements
- All partner data must be filtered by user's group membership
- C2M_Admins can see all partner data
- Partner users can only see their own company's jobs
- Never expose SOAP implementation details to client applications

## Current Implementation Status

### ✅ Completed
- **GMC API**: Mock implementation with realistic data for 3 partners (`prt_backend/gmc_api/`)
- **PRT API**: Full implementation with JWT validation and partner filtering (`prt_backend/prt_api/`)
- **NextJS Client**: Modern responsive UI with filtering, bulk operations, and export (`prt_client/`)
- **Mock Data**: Realistic job data for testing (8 jobs across 3 partners)

### 🚧 Next Steps
1. **Deploy GMC API**: `cd prt_backend/gmc_api && sam deploy --guided`
2. **Create Cognito User Pool**: Set up authentication infrastructure
3. **Deploy PRT API**: `cd prt_backend/prt_api && sam deploy --guided`
4. **Configure Client**: Update environment variables with API URLs and Cognito config
5. **Implement Authentication**: Add Amplify Auth to NextJS client

## Development Commands

### Client Development
```bash
cd prt_client
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm run lint         # Run linter
```

### Backend Development
```bash
# GMC API
cd prt_backend/gmc_api
pip install -r requirements.txt    # Install Python dependencies
sam build                          # Build Lambda functions
sam local start-api                # Run locally for testing

# PRT API
cd prt_backend/prt_api
pip install -r requirements.txt    # Install Python dependencies
sam build                          # Build Lambda functions
sam local start-api                # Run locally for testing
```

## Key Implementation Details

### Authentication Flow
1. Client authenticates with Cognito → receives JWT
2. Client sends JWT in Authorization header to PRT API
3. API Gateway validates JWT with Cognito User Pool Authorizer
4. Lambda extracts groups from JWT claims to determine partner company
5. Partner filtering applied automatically to all queries

### Data Flow
```
Client → PRT API → GMC API → Mock Data
         ↓
    Cognito JWT
```

### Mock Partner Companies
- `prints_r_us` - 3 jobs
- `fastprint_solutions` - 2 jobs  
- `quality_mail_co` - 2 jobs