# PRT API

Public API for printing partners to manage their print jobs. Provides secure access with partner-level data isolation using Cognito User Pool authentication.

## Authentication

Uses AWS API Gateway Cognito User Pool Authorizer:
- JWT tokens validated automatically by AWS
- Partner company extracted from `cognito:groups` claim
- C2M_Admins can access all partner data
- Partner users only see their own company's jobs

## Endpoints

### GET /jobs
Get jobs with filtering, sorting, and pagination.

**Authorization**: Bearer JWT token required

**Query Parameters:**
- `filter` (optional): JSON object `{"status":"PENDING_APPROVAL","mailclass":"First Class"}`
- `sort` (optional): JSON array `["drop_date","status"]`
- `numberOfJobs` (optional): Maximum jobs to return (default: 10, max: 100)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "jobs": [...],
  "pagination": {
    "total_count": 25,
    "numberOfJobs": 10,
    "offset": 0,
    "has_more": true
  },
  "user_context": {
    "partner_company": "prints_r_us",
    "is_admin": false,
    "username": "john.smith"
  }
}
```

### PUT /jobs
Resume multiple jobs in bulk.

**Authorization**: Bearer JWT token required

**Body:**
```json
{
  "jobIdsToResume": ["job_001", "job_002", "job_003"]
}
```

**Response:**
```json
{
  "message": "Resume operation completed for 3 jobs",
  "results": [
    {"job_id": "job_001", "success": true, "message": "Job resumed"},
    {"job_id": "job_002", "success": true, "message": "Job resumed"},
    {"job_id": "job_003", "success": false, "message": "Job not found"}
  ],
  "summary": {
    "total_requested": 3,
    "successful": 2,
    "failed": 1
  },
  "user_context": {
    "partner_company": "prints_r_us",
    "is_admin": false,
    "username": "john.smith"
  }
}
```

## Security Model

**Data Isolation:**
- Partner users: Only see jobs for their company
- C2M_Admins: Can see jobs for all companies
- Group membership determines access level

**Partner Company Extraction:**
- Groups like `prints_r_us_managers` → Partner: `prints_r_us`
- `C2M_Admins` group → Partner: `null` (all access)

## Environment Variables

- `GMC_API_URL`: Internal GMC API base URL
- `GMC_API_KEY`: API key for GMC API access
- `COGNITO_USER_POOL_ID`: Cognito User Pool ID (set by template)

## Deployment

```bash
sam build
sam deploy --guided --parameter-overrides \
  CognitoUserPoolId=us-east-1_XXXXXXXXX \
  GmcApiUrl=https://gmc-api.example.com/dev \
  GmcApiKey=your-gmc-api-key
```

## Development

```bash
# Install dependencies
pip install -r requirements.txt

# Run tests
pytest

# Local testing requires Cognito simulator
sam local start-api --env-vars env.json
```