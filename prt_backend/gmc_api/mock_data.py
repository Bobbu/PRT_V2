"""
Mock data for GMC API endpoints.
Simulates realistic job data for multiple printing partners.
"""

from datetime import datetime, timedelta
import uuid

# Mock job data for different printing partners
MOCK_JOBS = [
    # Prints R Us jobs
    {
        "id": "job_001",
        "partner_company": "prints_r_us",
        "status": "PENDING_APPROVAL",
        "drop_date": "2025-08-25",
        "mailing_date": "2025-08-27",
        "mailclass": "First Class",
        "paper_type": "White 20lb",
        "envelope": "Standard #10",
        "quantity": 1500,
        "customer_name": "Acme Corp",
        "job_name": "Monthly Statements - July 2025",
        "created_date": "2025-08-22T10:30:00Z",
        "estimated_cost": 875.50
    },
    {
        "id": "job_002", 
        "partner_company": "prints_r_us",
        "status": "IN_PRODUCTION",
        "drop_date": "2025-08-24",
        "mailing_date": "2025-08-26",
        "mailclass": "Standard",
        "paper_type": "White 24lb",
        "envelope": "Window #10",
        "quantity": 2300,
        "customer_name": "Global Tech Inc",
        "job_name": "Product Catalog Q3",
        "created_date": "2025-08-21T14:15:00Z",
        "estimated_cost": 1245.75
    },
    {
        "id": "job_003",
        "partner_company": "prints_r_us", 
        "status": "PENDING_APPROVAL",
        "drop_date": "2025-08-26",
        "mailing_date": "2025-08-28",
        "mailclass": "First Class",
        "paper_type": "Cream 20lb",
        "envelope": "Standard #9",
        "quantity": 850,
        "customer_name": "Local Credit Union",
        "job_name": "Account Notices",
        "created_date": "2025-08-22T16:45:00Z",
        "estimated_cost": 425.25
    },
    
    # FastPrint Solutions jobs
    {
        "id": "job_101",
        "partner_company": "fastprint_solutions",
        "status": "PENDING_APPROVAL",
        "drop_date": "2025-08-25",
        "mailing_date": "2025-08-27",
        "mailclass": "Priority",
        "paper_type": "White 28lb",
        "envelope": "Large 9x12",
        "quantity": 500,
        "customer_name": "Regional Hospital",
        "job_name": "Patient Billing Q2",
        "created_date": "2025-08-22T09:20:00Z",
        "estimated_cost": 750.00
    },
    {
        "id": "job_102",
        "partner_company": "fastprint_solutions",
        "status": "COMPLETED",
        "drop_date": "2025-08-20",
        "mailing_date": "2025-08-22",
        "mailclass": "First Class",
        "paper_type": "White 20lb", 
        "envelope": "Window #10",
        "quantity": 1200,
        "customer_name": "City Services Dept",
        "job_name": "Utility Bills - August",
        "created_date": "2025-08-19T11:30:00Z",
        "estimated_cost": 580.40
    },
    
    # Quality Mail Co jobs
    {
        "id": "job_201",
        "partner_company": "quality_mail_co",
        "status": "PENDING_APPROVAL",
        "drop_date": "2025-08-24",
        "mailing_date": "2025-08-26",
        "mailclass": "Standard",
        "paper_type": "Recycled 20lb",
        "envelope": "Standard #10",
        "quantity": 3500,
        "customer_name": "State University",
        "job_name": "Student Financial Aid Letters",
        "created_date": "2025-08-21T13:45:00Z",
        "estimated_cost": 1925.75
    },
    {
        "id": "job_202",
        "partner_company": "quality_mail_co",
        "status": "IN_PRODUCTION",
        "drop_date": "2025-08-23",
        "mailing_date": "2025-08-25",
        "mailclass": "First Class",
        "paper_type": "White 24lb",
        "envelope": "Standard #10",
        "quantity": 750,
        "customer_name": "Insurance Plus",
        "job_name": "Policy Renewals",
        "created_date": "2025-08-20T08:15:00Z",
        "estimated_cost": 445.50
    }
]

def get_jobs_for_partner(partner_company=None, status_filter=None, limit=10, offset=0):
    """
    Get jobs for a specific partner company with optional filtering.
    
    Args:
        partner_company: Filter by partner company (None for all)
        status_filter: Filter by job status
        limit: Maximum number of jobs to return
        offset: Number of jobs to skip
        
    Returns:
        List of job dictionaries
    """
    jobs = MOCK_JOBS.copy()
    
    # Filter by partner company
    if partner_company:
        jobs = [job for job in jobs if job["partner_company"] == partner_company]
    
    # Filter by status
    if status_filter:
        jobs = [job for job in jobs if job["status"] == status_filter]
    
    # Apply pagination
    start = offset
    end = offset + limit
    
    return {
        "jobs": jobs[start:end],
        "total_count": len(jobs),
        "has_more": end < len(jobs)
    }

def get_job_by_id(job_id, partner_company=None):
    """
    Get a specific job by ID, optionally filtered by partner company.
    
    Args:
        job_id: The job identifier
        partner_company: Optional partner filter for security
        
    Returns:
        Job dictionary or None if not found
    """
    for job in MOCK_JOBS:
        if job["id"] == job_id:
            if partner_company and job["partner_company"] != partner_company:
                return None  # Security: don't return other partner's jobs
            return job
    return None

def enable_job(job_id, partner_company=None):
    """
    Mock implementation of enabling/resuming a job.
    
    Args:
        job_id: The job identifier
        partner_company: Optional partner filter for security
        
    Returns:
        Success status and message
    """
    job = get_job_by_id(job_id, partner_company)
    if not job:
        return {"success": False, "message": f"Job {job_id} not found"}
    
    if job["status"] != "PENDING_APPROVAL":
        return {"success": False, "message": f"Job {job_id} is not pending approval"}
    
    # In real implementation, this would call GMC SOAP service
    # For now, just simulate success
    return {
        "success": True, 
        "message": f"Job {job_id} has been resumed and will proceed to production"
    }

def get_available_partners():
    """
    Get list of all partner companies in the mock data.
    """
    return list(set(job["partner_company"] for job in MOCK_JOBS))