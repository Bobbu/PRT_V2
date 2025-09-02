# PRT V2 - Partner Resource Tool

Modern replacement for GMC's retiring paWeb.war application, providing printing partners with a secure, responsive interface to manage their print jobs.

## 🔗 Quick Navigation

| Component | Description | Status | Documentation |
|-----------|-------------|--------|---------------|
| **Frontend** | NextJS Client with modern + legacy UI | ✅ Complete | **[→ README](prt_client/README.md)** |
| **PRT API** | Public business logic API | ✅ Complete | **[→ README](prt_backend/prt_api/README.md)** |
| **GMC API** | Internal SOAP wrapper | ✅ Complete | **[→ README](prt_backend/gmc_api/README.md)** |
| **User Management** | Authentication system + Admin Portal | ✅ Complete | **[→ README](prt_backend/user_management/README.md)** |
| **Admin Portal** | Standalone user management UI | ✅ Complete | **[→ README](prt_backend/user_management/admin-portal/README.md)** |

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

4. **User Management** (`prt_backend/user_management/`)
   - Complete AWS Cognito-based authentication subsystem
   - Standalone admin portal with built-in Amplify authentication
   - Hierarchical group structure for partner companies (owner → manager → team member)
   - JWT-based API authorization with role-based access control
   - Comprehensive REST API for user and partner management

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
├── docs/                          # Requirements and design documents
│   ├── design/
│   │   └── architecture.md
│   └── requirements/
│       ├── requirements.md
│       ├── prt_v2.md
│       └── gmc.wsdl
├── prt_backend/                   # Backend services
│   ├── gmc_api/                  # GMC SOAP wrapper → 📋 See README.md
│   ├── prt_api/                  # Public API → 📋 See README.md  
│   └── user_management/          # User Management subsystem → 📋 See README.md
├── prt_client/                   # NextJS client application → 📋 See README.md
└── CLAUDE.md                     # AI assistant guidance
```

## 🚦 Implementation Status

### ✅ Phase 1: Complete
- ✅ GMC API with comprehensive mock data (3 partners, 8 jobs)
- ✅ PRT API with JWT authorization and partner isolation logic
- ✅ NextJS client with modern responsive UI + legacy "Old School" view
- ✅ **User Management Subsystem** - Complete authentication system
  - ✅ AWS Cognito User Pool with hierarchical groups
  - ✅ REST API for user and partner management (8/8 tests passing)
  - ✅ Standalone Admin Portal with Amplify authentication
  - ✅ One-click deployment scripts

### 🚧 Phase 2: Integration & Deployment
1. ✅ ~~Deploy User Management to AWS~~ **COMPLETE**
2. ⏳ Deploy GMC API to AWS
3. ⏳ Deploy PRT API with Cognito integration  
4. ⏳ Connect client to deployed APIs
5. ⏳ Integrate Amplify Auth in NextJS client

### 📅 Phase 3: Production Features
- Real SOAP integration with GMC systems
- Advanced analytics and reporting dashboard
- Partner API access with rate limiting
- Audit logging and compliance features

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

### 📚 System Documentation
- [Architecture Design](docs/design/architecture.md)
- [Requirements](docs/requirements/requirements.md)
- [GMC WSDL](docs/requirements/gmc.wsdl)
- [Development Guide](CLAUDE.md)

### 🔗 Subsystem Documentation

#### Frontend
- **[NextJS Client](prt_client/README.md)** - Modern React application with responsive UI, advanced filtering, and CSV export

#### Backend APIs  
- **[PRT API](prt_backend/prt_api/README.md)** - Public-facing business logic API with JWT authorization and partner isolation
- **[GMC API](prt_backend/gmc_api/README.md)** - Internal REST wrapper over GMC SOAP services with mock data for development

#### User Management
- **[User Management Subsystem](prt_backend/user_management/README.md)** - Complete AWS Cognito-based authentication with:
  - 🎯 **[Standalone Admin Portal](prt_backend/user_management/admin-portal/README.md)** - Independent user management interface
  - 🔐 Multi-tenant architecture with role-based permissions  
  - 👥 User and partner management APIs
  - 🧪 Comprehensive test suite (8/8 tests passing)
  - 🚀 One-click deployment

## 🤝 Contributing

This is an internal C2M project. For questions or issues, contact the development team.

## 📄 License

Proprietary - Click2Mail Internal Use Only

---

**Project Status**: 🟡 In Development  
**Target Launch**: TBD  
**Replacing**: GMC paWeb.war (v16 retirement)

---

## 🤖 Key Things Claude Code Did to Make This Happen

### 1. **Architected the Two-Layer API Solution**
Recognizing the complexity of GMC's SOAP WSDL service, Claude Code designed a clean two-layer REST API architecture:
- **GMC API Layer**: Internal REST wrapper that completely abstracts SOAP complexity
- **PRT API Layer**: Public-facing business logic layer with partner isolation
- This separation ensures clean code, easier maintenance, and the ability to swap implementations without affecting clients

### 2. **Created the Complete Full-Stack Application**
From scratch, Claude Code built:
- **Modern NextJS 15 Client** with TypeScript, Tailwind CSS, and Radix UI components
- **AWS Lambda Functions** in Python for both API layers
- **Mock Data System** with realistic job data for 3 partner companies
- **JWT Authorization Logic** with Cognito group-based partner filtering
- **SAM Templates** for serverless deployment

### 3. **Implemented the Modern View**
The modern interface features:
- **Responsive Design**: Mobile-first approach with breakpoints for all devices
- **Advanced Filtering**: Real-time search across job names, customers, and IDs
- **Status-Based Filtering**: Filter by PENDING_APPROVAL, IN_PRODUCTION, etc.
- **Bulk Operations**: Select all/individual jobs with checkbox selection
- **Smart Status Badges**: Color-coded status indicators for quick scanning
- **CSV Export**: One-click export with proper formatting and timestamps
- **Error Handling**: Graceful error states with user-friendly messages

### 4. **Built the "Old School View" for User Transition**
Understanding the importance of user adoption, Claude Code created a nostalgic legacy view:

#### **Visual Faithfulness**
- **Orange Header (#E09336)**: Exact color match to legacy system
- **Grey Background**: Classic enterprise software aesthetic
- **Traditional HTML Tables**: Simple, familiar table structure
- **Navigation Tabs**: Dashboard, Error Jobs, Objects View tabs
- **Inspire Automation Branding**: Maintained legacy branding with package icon

#### **Intelligent Data Mapping**
- **Status Translation**: Modern statuses map to legacy terminology
  - PENDING_APPROVAL → "send to print center"
  - IN_PRODUCTION → "printing"
- **Paper Type Conversion**: Maps modern descriptions to legacy codes
  - "White 20lb" → "100_MATTE_COATED_WHITE_COVER"
  - "White 24lb" → "100_GLOSS_COATED_WHITE_COVER"
- **Product SKU Generation**: Creates legacy SKUs based on job type
  - Statements → "ED65-PM"
  - Catalogs → "ED65-PM-RTM"
- **Mail Class Mapping**: Converts to legacy EDDM formats

#### **View Mode Toggle**
- **Persistent Preference**: Uses localStorage to remember user's choice
- **Seamless Switching**: Instant toggle between modern and classic views
- **Shared Functionality**: Both views use same data and operations
- **Strategic Positioning**: Toggle placed prominently in header for easy access

### 5. **Repository Organization & Version Control**
- **Proper Git Structure**: Initialized repository at project root, avoiding nested repos
- **Comprehensive .gitignore**: Covers Node.js, Python, AWS SAM, and IDE files
- **Clear Documentation**: Created CLAUDE.md for development guidance
- **Initial Commit**: Properly structured with all project files

### 6. **Mock Data Strategy**
Created realistic test data including:
- **3 Partner Companies**: prints_r_us, fastprint_solutions, quality_mail_co
- **8 Diverse Jobs**: Monthly statements, product catalogs, account notices
- **Realistic Attributes**: Quantities (850-2300), dates, mail classes, paper types
- **Cost Estimates**: Believable pricing for print jobs

### 7. **Security & Authorization Design**
- **Partner Isolation**: Users only see their company's jobs
- **Hierarchical Groups**: Owner, managers, team members per partner
- **Admin Override**: C2M_Admins have system-wide access
- **JWT Claims Processing**: Extracts and validates user context from tokens

### 8. **Developer Experience Optimizations**
- **Type Safety**: Full TypeScript implementation with proper interfaces
- **Component Reusability**: Modular UI components (badges, buttons, tables)
- **API Client Abstraction**: Clean API client with error handling
- **Development Workflow**: Hot reloading, mock data fallback, clear error messages

This implementation balances modern development practices with respect for existing user workflows, ensuring both technical excellence and smooth user adoption.

---

## 🚀 Initial Setup

This repository was initialized with the following structure:
- NextJS client application in `prt_client/`
- AWS backend services in `prt_backend/`
  - GMC API: REST wrapper for SOAP services
  - PRT API: Business logic layer
- Project documentation and requirements
- Proper .gitignore for full-stack project

🤖 Generated with [Claude Code](https://claude.ai/code)

Co-Authored-By: Claude <noreply@anthropic.com>