export interface Job {
  id: string
  partner_company: string
  status: 'PENDING_APPROVAL' | 'IN_PRODUCTION' | 'COMPLETED'
  drop_date: string
  mailing_date: string
  mailclass: string
  paper_type: string
  envelope: string
  quantity: number
  customer_name: string
  job_name: string
  created_date: string
  estimated_cost: number
}

export interface JobsResponse {
  jobs: Job[]
  pagination: {
    total_count: number
    numberOfJobs: number
    offset: number
    has_more: boolean
  }
  user_context: {
    partner_company: string
    is_admin: boolean
    username: string
  }
}

export interface ResumeJobsRequest {
  jobIdsToResume: string[]
}

export interface ResumeJobsResponse {
  message: string
  results: Array<{
    job_id: string
    success: boolean
    message: string
  }>
  summary: {
    total_requested: number
    successful: number
    failed: number
  }
  user_context: {
    partner_company: string
    is_admin: boolean
    username: string
  }
}