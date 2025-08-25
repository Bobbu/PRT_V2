# GMC API

REST wrapper over GMC's SOAP service for internal use by PRT API.

## Endpoints

### GET /jobs
Get jobs with filtering and pagination.

**Query Parameters:**
- `partner_company` (optional): Filter by partner company
- `status` (optional): Filter by job status (PENDING_APPROVAL, IN_PRODUCTION, COMPLETED)
- `limit` (optional): Maximum jobs to return (default: 10, max: 100)
- `offset` (optional): Pagination offset (default: 0)

**Response:**
```json
{
  "jobs": [...],
  "pagination": {
    "total_count": 25,
    "limit": 10,
    "offset": 0,
    "has_more": true
  }
}
```

### PUT /jobs/enable
Resume/enable multiple jobs.

**Body:**
```json
{
  "job_ids": ["job_001", "job_002"],
  "partner_company": "prints_r_us"
}
```

**Response:**
```json
{
  "results": [
    {"job_id": "job_001", "success": true, "message": "Job resumed"},
    {"job_id": "job_002", "success": false, "message": "Job not found"}
  ],
  "summary": {
    "total_requested": 2,
    "successful": 1,
    "failed": 1
  }
}
```

## Mock Data

Currently uses mock data with realistic job information for three partners:
- `prints_r_us`
- `fastprint_solutions` 
- `quality_mail_co`

## Deployment

```bash
sam build
sam deploy --guided
```

## Development

```bash
# Install dependencies
pip install -r requirements.txt

# Run tests
pytest

# Local testing with SAM
sam local start-api
```