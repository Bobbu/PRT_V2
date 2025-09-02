'use client'

import { useState } from 'react'
import { Job } from '@/types/job'
import { JobStatusBadge } from './JobStatusBadge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Play, RefreshCw, Package, Calendar, Mail, FileText, XCircle, Trash2 } from 'lucide-react'

interface JobsTableProps {
  jobs: Job[]
  selectedJobs: string[]
  onJobSelect: (jobId: string, selected: boolean) => void
  onSelectAll: (selected: boolean) => void
  onResumeSelected: () => void
  onCancelJob: (jobId: string) => void
  onDeleteJob: (jobId: string) => void
  userCanCancelDelete: boolean
  isLoading?: boolean
}

export function JobsTable({
  jobs,
  selectedJobs,
  onJobSelect,
  onSelectAll,
  onResumeSelected,
  onCancelJob,
  onDeleteJob,
  userCanCancelDelete,
  isLoading = false
}: JobsTableProps) {
  const allSelected = jobs.length > 0 && selectedJobs.length === jobs.length
  const someSelected = selectedJobs.length > 0 && selectedJobs.length < jobs.length
  const pendingJobs = selectedJobs.filter(id => 
    jobs.find(job => job.id === id)?.status === 'PENDING_APPROVAL'
  ).length

  return (
    <div className="bg-white rounded-lg border shadow-sm">
      {/* Action Bar */}
      <div className="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-4">
          <Checkbox
            checked={allSelected}
            onCheckedChange={onSelectAll}
            className="h-5 w-5"
          />
          <span className="text-sm text-gray-600">
            {selectedJobs.length > 0 
              ? `${selectedJobs.length} of ${jobs.length} selected`
              : `${jobs.length} jobs`
            }
          </span>
        </div>
        
        {selectedJobs.length > 0 && (
          <div className="flex items-center gap-2">
            {pendingJobs > 0 && (
              <Button
                onClick={onResumeSelected}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700"
                size="sm"
              >
                <Play className="h-4 w-4 mr-2" />
                Resume {pendingJobs} Job{pendingJobs > 1 ? 's' : ''}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left p-4 w-12">
                <span className="sr-only">Select</span>
              </th>
              <th className="text-left p-4 font-medium text-gray-900">Job Details</th>
              <th className="text-left p-4 font-medium text-gray-900">Status</th>
              <th className="text-left p-4 font-medium text-gray-900">Mailing Info</th>
              <th className="text-left p-4 font-medium text-gray-900">Specifications</th>
              <th className="text-left p-4 font-medium text-gray-900">Cost</th>
              {userCanCancelDelete && (
                <th className="text-left p-4 font-medium text-gray-900 w-32">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr
                key={job.id}
                className={`border-b hover:bg-gray-50 transition-colors ${
                  selectedJobs.includes(job.id) ? 'bg-blue-50' : ''
                }`}
              >
                {/* Checkbox */}
                <td className="p-4">
                  <Checkbox
                    checked={selectedJobs.includes(job.id)}
                    onCheckedChange={(checked) => onJobSelect(job.id, !!checked)}
                    className="h-4 w-4"
                  />
                </td>

                {/* Job Details */}
                <td className="p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-gray-900">{job.job_name}</span>
                    </div>
                    <div className="text-sm text-gray-600">{job.customer_name}</div>
                    <div className="text-xs text-gray-500">ID: {job.id}</div>
                  </div>
                </td>

                {/* Status */}
                <td className="p-4">
                  <JobStatusBadge status={job.status} />
                </td>

                {/* Mailing Info */}
                <td className="p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span>Drop: {formatDate(job.drop_date)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span>Mail: {formatDate(job.mailing_date)}</span>
                    </div>
                    <div className="text-sm text-gray-600">{job.mailclass}</div>
                  </div>
                </td>

                {/* Specifications */}
                <td className="p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span>{job.quantity.toLocaleString()} pieces</span>
                    </div>
                    <div className="text-sm text-gray-600">{job.paper_type}</div>
                    <div className="text-sm text-gray-600">{job.envelope}</div>
                  </div>
                </td>

                {/* Cost */}
                <td className="p-4">
                  <div className="text-lg font-semibold text-gray-900">
                    {formatCurrency(job.estimated_cost)}
                  </div>
                </td>

                {/* Actions */}
                {userCanCancelDelete && (
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => onCancelJob(job.id)}
                        variant="outline"
                        size="sm"
                        className="text-orange-600 hover:text-orange-700 border-orange-200 hover:border-orange-300"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        onClick={() => onDeleteJob(job.id)}
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {jobs.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
          <p className="text-gray-600">Try adjusting your filters or refresh the page.</p>
        </div>
      )}
    </div>
  )
}