'use client'

import { useState, useEffect } from 'react'
import { Job, JobsResponse } from '@/types/job'
import { api, ApiError } from '@/lib/api'
import { JobsTable } from '@/components/JobsTable'
import { JobFilters, FilterState } from '@/components/JobFilters'
import { OldSchoolJobsTable } from '@/components/OldSchoolJobsTable'
import { ViewModeToggle } from '@/components/ViewModeToggle'
import { Button } from '@/components/ui/button'
import { Download, AlertCircle, User, Settings } from 'lucide-react'
import Link from 'next/link'

// Mock data for development (remove when API is connected)
const mockJobs: Job[] = [
  {
    id: "job_001",
    partner_company: "prints_r_us",
    status: "PENDING_APPROVAL",
    drop_date: "2025-08-25",
    mailing_date: "2025-08-27",
    mailclass: "First Class",
    paper_type: "White 20lb",
    envelope: "Standard #10",
    quantity: 1500,
    customer_name: "Acme Corp",
    job_name: "Monthly Statements - July 2025",
    created_date: "2025-08-22T10:30:00Z",
    estimated_cost: 875.50
  },
  {
    id: "job_002",
    partner_company: "prints_r_us",
    status: "IN_PRODUCTION",
    drop_date: "2025-08-24",
    mailing_date: "2025-08-26",
    mailclass: "Standard",
    paper_type: "White 24lb",
    envelope: "Window #10",
    quantity: 2300,
    customer_name: "Global Tech Inc",
    job_name: "Product Catalog Q3",
    created_date: "2025-08-21T14:15:00Z",
    estimated_cost: 1245.75
  },
  {
    id: "job_003",
    partner_company: "prints_r_us",
    status: "PENDING_APPROVAL",
    drop_date: "2025-08-26",
    mailing_date: "2025-08-28",
    mailclass: "First Class",
    paper_type: "Cream 20lb",
    envelope: "Standard #9",
    quantity: 850,
    customer_name: "Local Credit Union",
    job_name: "Account Notices",
    created_date: "2025-08-22T16:45:00Z",
    estimated_cost: 425.25
  }
]

export default function Home() {
  const [jobs, setJobs] = useState<Job[]>(mockJobs)
  const [selectedJobs, setSelectedJobs] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'modern' | 'classic'>(() => {
    // Persist view mode preference in localStorage
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('prt-view-mode') as 'modern' | 'classic') || 'modern'
    }
    return 'modern'
  })
  const [userContext, setUserContext] = useState({
    username: 'demo.user',
    partner_company: 'prints_r_us',
    is_admin: false,
    can_cancel_delete: true  // Set to true for testing admin/customer service users
  })
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: '',
    mailclass: '',
    customer: ''
  })

  const loadJobs = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // In development, use mock data
      if (process.env.NODE_ENV === 'development') {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Apply client-side filtering for demo
        let filteredJobs = mockJobs
        
        if (filters.search) {
          const searchLower = filters.search.toLowerCase()
          filteredJobs = filteredJobs.filter(job => 
            job.job_name.toLowerCase().includes(searchLower) ||
            job.customer_name.toLowerCase().includes(searchLower) ||
            job.id.toLowerCase().includes(searchLower)
          )
        }
        
        if (filters.status) {
          filteredJobs = filteredJobs.filter(job => job.status === filters.status)
        }
        
        if (filters.mailclass) {
          filteredJobs = filteredJobs.filter(job => job.mailclass === filters.mailclass)
        }
        
        if (filters.customer) {
          const customerLower = filters.customer.toLowerCase()
          filteredJobs = filteredJobs.filter(job => 
            job.customer_name.toLowerCase().includes(customerLower)
          )
        }
        
        setJobs(filteredJobs)
      } else {
        // Production: use real API
        const apiFilters: Record<string, string> = {}
        if (filters.status) apiFilters.status = filters.status
        if (filters.mailclass) apiFilters.mailclass = filters.mailclass
        
        const response = await api.getJobs({
          filter: Object.keys(apiFilters).length > 0 ? apiFilters : undefined
        })
        
        setJobs(response.jobs)
        setUserContext(response.user_context)
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to load jobs. Please try again.')
      }
      console.error('Error loading jobs:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleJobSelect = (jobId: string, selected: boolean) => {
    setSelectedJobs(prev => 
      selected 
        ? [...prev, jobId]
        : prev.filter(id => id !== jobId)
    )
  }

  const handleSelectAll = (selected: boolean) => {
    setSelectedJobs(selected ? jobs.map(job => job.id) : [])
  }

  const handleResumeSelected = async () => {
    const pendingJobs = selectedJobs.filter(id => 
      jobs.find(job => job.id === id)?.status === 'PENDING_APPROVAL'
    )
    
    if (pendingJobs.length === 0) return
    
    setIsLoading(true)
    try {
      if (process.env.NODE_ENV === 'development') {
        // Mock the resume operation
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Update job statuses to IN_PRODUCTION
        setJobs(prev => prev.map(job => 
          pendingJobs.includes(job.id) 
            ? { ...job, status: 'IN_PRODUCTION' as const }
            : job
        ))
        
        setSelectedJobs([])
      } else {
        await api.resumeJobs(pendingJobs)
        await loadJobs() // Refresh jobs after resume
        setSelectedJobs([])
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to resume jobs. Please try again.')
      }
      console.error('Error resuming jobs:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelJob = async (jobId: string) => {
    if (!userContext.can_cancel_delete) {
      setError('You do not have permission to cancel jobs.')
      return
    }

    if (!confirm('Are you sure you want to cancel this job?')) {
      return
    }

    setIsLoading(true)
    try {
      if (process.env.NODE_ENV === 'development') {
        // Mock the cancel operation
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Update job status to CANCELLED (would need to add this status to the Job type)
        setJobs(prev => prev.filter(job => job.id !== jobId)) // For now, just remove it
      } else {
        await api.cancelJob(jobId)
        await loadJobs() // Refresh jobs after cancel
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to cancel job. Please try again.')
      }
      console.error('Error cancelling job:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteJob = async (jobId: string) => {
    if (!userContext.can_cancel_delete) {
      setError('You do not have permission to delete jobs.')
      return
    }

    if (!confirm('Are you sure you want to permanently delete this job? This action cannot be undone.')) {
      return
    }

    setIsLoading(true)
    try {
      if (process.env.NODE_ENV === 'development') {
        // Mock the delete operation
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Remove job from list
        setJobs(prev => prev.filter(job => job.id !== jobId))
      } else {
        await api.deleteJob(jobId)
        await loadJobs() // Refresh jobs after delete
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Failed to delete job. Please try again.')
      }
      console.error('Error deleting job:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleExport = () => {
    // Simple CSV export
    const headers = ['Job ID', 'Job Name', 'Customer', 'Status', 'Mail Class', 'Quantity', 'Drop Date', 'Mailing Date', 'Cost']
    const csvData = [
      headers.join(','),
      ...jobs.map(job => [
        job.id,
        `"${job.job_name}"`,
        `"${job.customer_name}"`,
        job.status,
        job.mailclass,
        job.quantity,
        job.drop_date,
        job.mailing_date,
        job.estimated_cost
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csvData], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `jobs-export-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  const handleViewModeChange = (mode: 'modern' | 'classic') => {
    setViewMode(mode)
    if (typeof window !== 'undefined') {
      localStorage.setItem('prt-view-mode', mode)
    }
  }

  // Load jobs on component mount and when filters change
  useEffect(() => {
    loadJobs()
  }, [filters])

  // Render Old School View if selected
  if (viewMode === 'classic') {
    return (
      <div>
        <div className="bg-white p-4 border-b flex justify-end">
          <ViewModeToggle 
            viewMode={viewMode} 
            onViewModeChange={handleViewModeChange} 
          />
        </div>
        <OldSchoolJobsTable
          jobs={jobs.map(job => ({
            ...job,
            scheduledDate: job.drop_date
          }))}
          selectedJobs={new Set(selectedJobs)}
          onSelectionChange={handleJobSelect}
          onSelectAll={handleSelectAll}
          onResumeSelected={handleResumeSelected}
          isLoading={isLoading}
          partnerCompany={userContext.partner_company}
          username={userContext.username}
        />
      </div>
    )
  }

  // Modern View
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">PRT Dashboard</h1>
              <div className="ml-4 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {userContext.partner_company?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Demo Partner'}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/users">
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  User Management
                </Button>
              </Link>
              <ViewModeToggle 
                viewMode={viewMode} 
                onViewModeChange={handleViewModeChange} 
              />
              <div className="flex items-center text-sm text-gray-600">
                <User className="h-4 w-4 mr-2" />
                {userContext.username}
                {userContext.is_admin && (
                  <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded text-xs">Admin</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Filters */}
          <JobFilters
            filters={filters}
            onFiltersChange={setFilters}
            onRefresh={loadJobs}
            isLoading={isLoading}
          />

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setError(null)}
                className="ml-auto"
              >
                Dismiss
              </Button>
            </div>
          )}

          {/* Actions Bar */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {jobs.length} job{jobs.length !== 1 ? 's' : ''}
            </div>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={jobs.length === 0}
            >
              <Download className="h-4 w-4 mr-2" />
              Export to CSV
            </Button>
          </div>

          {/* Jobs Table */}
          <JobsTable
            jobs={jobs}
            selectedJobs={selectedJobs}
            onJobSelect={handleJobSelect}
            onSelectAll={handleSelectAll}
            onResumeSelected={handleResumeSelected}
            onCancelJob={handleCancelJob}
            onDeleteJob={handleDeleteJob}
            userCanCancelDelete={userContext.can_cancel_delete}
            isLoading={isLoading}
          />
        </div>
      </main>
    </div>
  )
}
