# PRT V2 - Partner Resource Tool

Modern replacement for GMC's retiring paWeb.war application, providing printing partners with a secure, responsive interface to manage their print jobs.

## 🎯 Project Goals

Replace the legacy printing partner interface with:
- Modern, responsive web application
- Clean REST API architecture
- Secure partner data isolation
- Improved user experience
- Scalable serverless infrastructure

## 🏗️ Architecture Overview

```
┌─────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   NextJS    │       │   PRT API    │       │   GMC API    │       │     GMC      │
│   Client    │──────▶│   (Public)   │──────▶│  (Internal)  │──────▶│  SOAP WSDL   │
│             │ JWT   │              │       │              │       │              │
└─────────────┘       └──────────────┘       └──────────────┘       └──────────────┘
       │                     │
       │                     │
       └─────────────────────┘
                 │
         ┌──────▼──────┐
         │   Cognito   │
         │  User Pool  │
         └─────────────┘
```

### Components

1. **NextJS Client** (`prt_client/`)
   - Modern responsive UI built with Next.js 15, TypeScript, and Tailwind CSS
   - Advanced filtering, bulk operations, and CSV export
   - Secure JWT-based authentication

2. **PRT API** (`prt_backend/prt_api/`)
   - Public-facing API for printing partners
   - AWS Lambda + API Gateway
   - Cognito User Pool authorization
   - Partner-level data isolation

3. **GMC API** (`prt_backend/gmc_api/`)
   - Internal REST wrapper over GMC SOAP service
   - Eliminates SOAP complexity from business logic
   - Mock implementation for development

4. **User Management**
   - AWS Cognito User Pools
   - Hierarchical group structure for partner companies
   - JWT-based authentication and authorization

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10
- AWS SAM CLI
- AWS Account (for deployment)

### Local Development

```bash
# Start the client
cd prt_client
npm install
npm run dev
# Opens at http://localhost:3000

# Test backend APIs locally
cd prt_backend/gmc_api
sam build && sam local start-api
# API at http://localhost:3000

cd prt_backend/prt_api  
sam build && sam local start-api
# API at http://localhost:3001
```

## 📋 Features

### For Printing Partners
- ✅ Secure login with partner isolation
- ✅ View and filter print jobs
- ✅ Bulk job approval/resumption
- ✅ Advanced search and filtering
- ✅ Export data to CSV
- ✅ Responsive mobile interface

### For C2M Admins
- ✅ Access all partner data
- ✅ User management capabilities
- ✅ System-wide job visibility

## 🔒 Security Model

### Partner Isolation
- Users only see jobs for their partner company
- Partner determined from Cognito group membership
- C2M_Admins have full access

### Group Structure
```
C2M_Admins                    # System administrators
prints_r_us_owner            # Single owner per partner
prints_r_us_managers         # Can manage team members  
prints_r_us_team_members     # Regular users
```

## 📁 Project Structure

```
prt_v2/
├── docs/                    # Requirements and design documents
│   ├── design/
│   │   └── architecture.md
│   └── requirements/
│       ├── requirements.md
│       ├── prt_v2.md
│       └── gmc.wsdl
├── prt_backend/            # Backend services
│   ├── gmc_api/           # GMC SOAP wrapper
│   └── prt_api/           # Public API
├── prt_client/            # NextJS client application
└── CLAUDE.md              # AI assistant guidance
```

## 🚦 Implementation Status

### ✅ Phase 1: Complete
- GMC API with mock data
- PRT API with authorization logic
- NextJS client with full UI

### 🚧 Phase 2: Next Steps
1. Deploy GMC API to AWS
2. Create Cognito User Pool
3. Deploy PRT API with Cognito integration
4. Connect client to deployed APIs
5. Implement authentication in client

### 📅 Phase 3: Future
- Real SOAP integration with GMC
- User management interface
- Analytics and reporting
- API access for partners

## 🛠️ Technology Stack

### Frontend
- Next.js 15 with App Router
- TypeScript
- Tailwind CSS
- Radix UI Components
- AWS Amplify (authentication)

### Backend
- AWS Lambda (Python 3.10)
- AWS API Gateway
- AWS Cognito
- AWS SAM for deployment

## 📝 Documentation

- [Architecture Design](docs/design/architecture.md)
- [Requirements](docs/requirements/requirements.md)
- [GMC WSDL](docs/requirements/gmc.wsdl)
- [Development Guide](CLAUDE.md)

## 🤝 Contributing

This is an internal C2M project. For questions or issues, contact the development team.

## 📄 License

Proprietary - Click2Mail Internal Use Only

---

**Project Status**: 🟡 In Development  
**Target Launch**: TBD  
**Replacing**: GMC paWeb.war (v16 retirement)