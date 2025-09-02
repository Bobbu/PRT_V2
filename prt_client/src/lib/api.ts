import { Job, JobsResponse, ResumeJobsRequest, ResumeJobsResponse, CancelJobResponse, DeleteJobResponse } from '@/types/job'

const API_BASE_URL = process.env.NEXT_PUBLIC_PRT_API_URL || 'https://api.example.com/dev'

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function makeRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`
  
  // Get JWT token from wherever it's stored (localStorage, cookies, etc.)
  const token = localStorage.getItem('authToken')
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  })

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`
    try {
      const errorData = await response.json()
      errorMessage = errorData.error || errorMessage
    } catch {
      // If we can't parse the error, just use the status
    }
    throw new ApiError(response.status, errorMessage)
  }

  return response.json()
}

export const api = {
  async getJobs(params: {
    filter?: Record<string, string>
    sort?: string[]
    numberOfJobs?: number
    offset?: number
  } = {}): Promise<JobsResponse> {
    const searchParams = new URLSearchParams()
    
    if (params.filter && Object.keys(params.filter).length > 0) {
      searchParams.append('filter', JSON.stringify(params.filter))
    }
    
    if (params.sort && params.sort.length > 0) {
      searchParams.append('sort', JSON.stringify(params.sort))
    }
    
    if (params.numberOfJobs !== undefined) {
      searchParams.append('numberOfJobs', params.numberOfJobs.toString())
    }
    
    if (params.offset !== undefined) {
      searchParams.append('offset', params.offset.toString())
    }

    const queryString = searchParams.toString()
    const endpoint = `/jobs${queryString ? `?${queryString}` : ''}`
    
    return makeRequest<JobsResponse>(endpoint)
  },

  async resumeJobs(jobIds: string[]): Promise<ResumeJobsResponse> {
    const request: ResumeJobsRequest = {
      jobIdsToResume: jobIds
    }
    
    return makeRequest<ResumeJobsResponse>('/jobs', {
      method: 'PUT',
      body: JSON.stringify(request)
    })
  },

  async cancelJob(jobId: string, reason?: string): Promise<CancelJobResponse> {
    return makeRequest<CancelJobResponse>(`/jobs/${encodeURIComponent(jobId)}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    })
  },

  async deleteJob(jobId: string): Promise<DeleteJobResponse> {
    return makeRequest<DeleteJobResponse>(`/jobs/${encodeURIComponent(jobId)}`, {
      method: 'DELETE'
    })
  }
}

export { ApiError }