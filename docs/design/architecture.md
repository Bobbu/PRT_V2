# Architecture for PRT V2

Considered options brought forward from [prt_v2.md](../requirements/prt_v2.md) include:
1. Option \#1: Next.js application directly communicates with GMC
1. Option \#2: Implement a PRT API server
1. Option \#3: Implement PRT API implemented as lambdas - CHOSEN and PREFERRED for prototyping

Speaking on this topic on August 21, we have selected to push forward with option 3 for this prototype, knowing that certain implementation choices may be overruled.

Building off the proposed options, and favoring option 3, PRT V2 Relies on four major components:
1. GMC
1. PRT User Management
1. PRT API
1. PRT Client App

## GMC

GMC is an external service providing a SOAP API with two key endpoints that we require:
1. GetJobs Returns all active jobs for a given printing partner that match their other filtering criteria.
1. ResumeJobs - Instructs GMC to continue processing the print job(s) provided.

You can see more by examing the [gmc.wsdl](../requirements/gmc.wsdl).

## PRT User Management

PRT User Management is provided as a conceptual and policy driven compoene teffectively implemented through controlled use of Amazon Cognito, which itself provides user pools. groups, and ways to create and manage them, plus key services such as authentication and authorization through the use of JWTs and groups.

## PRT API

PRT API is provided through API Gateway - Provides a secure addressable API which can be tested and deployed in stages from dev to prod. Also serverless implementation through AWS Lambdas - Provides for handleers for each oft he API endpoints. WE choose to employ Python 3.10 to do so. The Lambdas will talk securely to GMC, providing a complete wrapper over it.

The two key endpoints are documented below.

### GET /jobs

Gets the active jobs owned by the printing partner (derived from the membership of the user).

#### Parameters:  

filter (optional): JSON {“attribute1”:”value1”, “attribute2”:”value2”}  
sort (optional): JSON {\[“attribute1”,”attribute2”\]  
numberOfJobs (optional): default 10  
Offset (optional): default 0

#### Response: 

JSON {\[{job1},{job2},{job3}\]

### PUT /jobs

Resumes the jobs that are passed in the body of the method.

#### Body:  

jobIdsToResume: JSON {“id1”,”id2”,”id3”}

#### Response:

JSON{“message”:”...”}

#### Job

Some 35 fields in a relatively flat object:  

id  
status  
drop\_date  
mailing\_date  
mailclass  
paper\_type  
...


## PRT Client App

PRT Client App is a responsive NextJS that will depend on the PRT API for its endpoints as well as PRT User Management.

### Implementation Architecture

#### Two-Layer API Design

To eliminate SOAP complexity and improve maintainability, we've implemented a two-layer API architecture:

```
┌─────────────┐       ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│   NextJS    │       │   PRT API    │       │   GMC API    │       │     GMC      │
│   Client    │──────▶│   (Public)   │──────▶│  (Internal)  │──────▶│  SOAP WSDL   │
│             │ JWT   │              │ REST  │              │ SOAP  │              │
└─────────────┘       └──────────────┘       └──────────────┘       └──────────────┘
```

##### GMC API Layer (Internal)

- **Purpose**: Complete REST wrapper over GMC's SOAP service
- **Location**: `prt_backend/gmc_api/`
- **Technology**: AWS Lambda (Python 3.10) + API Gateway
- **Authentication**: API Key for internal service-to-service
- **Endpoints**:
  - `GET /jobs` - Maps to GMC's getIdentifiers + getAttributes
  - `PUT /jobs/enable` - Maps to GMC's enable operation
  - Future: Full WSDL coverage for all GMC operations

##### PRT API Layer (Public)

- **Purpose**: Business logic and partner authorization
- **Location**: `prt_backend/prt_api/`
- **Technology**: AWS Lambda (Python 3.10) + API Gateway
- **Authentication**: Cognito User Pool Authorizer (JWT)
- **Partner Isolation**: Automatic filtering based on JWT groups
- **Endpoints**:
  - `GET /jobs` - Returns filtered jobs for partner
  - `PUT /jobs` - Bulk resume operation

### Authentication & Authorization Flow

1. **User Login**: Client authenticates with Cognito → receives JWT
2. **API Request**: Client sends JWT in Authorization header
3. **JWT Validation**: API Gateway validates token with Cognito
4. **Group Extraction**: Lambda extracts groups from JWT claims
5. **Partner Determination**: System derives partner from group name
6. **Data Filtering**: API returns only partner-specific data

### Security Model

#### Group-Based Access Control

```
User Groups:
├── C2M_Admins                    # Full access to all partners
└── Partner Groups:
    ├── prints_r_us_owner         # Partner owner (future use)
    ├── prints_r_us_managers      # Can manage team members
    └── prints_r_us_team_members  # Regular users

Partner Extraction:
"prints_r_us_managers" → partner: "prints_r_us"
"C2M_Admins" → partner: null (all access)
```

### Current Implementation Status

#### ✅ Completed Components

- **GMC API**: Mock implementation with realistic test data
- **PRT API**: Full authorization and business logic
- **NextJS Client**: Modern UI with all required features
- **Mock Data**: 8 jobs across 3 partner companies

#### 🚧 Deployment Requirements

1. AWS Account with appropriate permissions
2. Cognito User Pool creation
3. API Gateway deployment
4. Lambda function deployment
5. Environment variable configuration

### Technology Choices

#### Frontend

- **Next.js 15**: Latest version with App Router
- **TypeScript**: Type safety and better developer experience
- **Tailwind CSS**: Rapid UI development
- **Radix UI**: Accessible component primitives
- **AWS Amplify**: Authentication integration (planned)

#### Backend

- **Python 3.10**: Lambda runtime compatibility
- **AWS SAM**: Infrastructure as code
- **API Gateway**: Managed API service
- **Cognito**: Managed authentication service

### Benefits of This Architecture

1. **No SOAP in Business Logic**: Clean REST interfaces throughout
2. **Scalability**: Serverless auto-scaling with Lambda
3. **Security**: Partner isolation enforced at API layer
4. **Maintainability**: Clear separation of concerns
5. **Flexibility**: GMC API can serve other applications
6. **Cost-Effective**: Pay-per-use serverless model

