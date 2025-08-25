'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Filter, X, RefreshCw } from 'lucide-react'

export interface FilterState {
  search: string
  status: string
  mailclass: string
  customer: string
}

interface JobFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  onRefresh: () => void
  isLoading?: boolean
}

export function JobFilters({ 
  filters, 
  onFiltersChange, 
  onRefresh, 
  isLoading = false 
}: JobFiltersProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateFilter = (key: keyof FilterState, value: string) => {
    onFiltersChange({
      ...filters,
      [key]: value
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      search: '',
      status: '',
      mailclass: '',
      customer: ''
    })
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== '')

  return (
    <div className="bg-white p-4 rounded-lg border shadow-sm space-y-4">
      {/* Primary Search */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search jobs, customers, or job names..."
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Button
          variant="outline"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="whitespace-nowrap"
        >
          <Filter className="h-4 w-4 mr-2" />
          {showAdvanced ? 'Hide Filters' : 'More Filters'}
        </Button>
        
        <Button
          variant="outline"
          onClick={onRefresh}
          disabled={isLoading}
          className="whitespace-nowrap"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <Select
              value={filters.status}
              onValueChange={(value) => updateFilter('status', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All statuses</SelectItem>
                <SelectItem value="PENDING_APPROVAL">Pending Approval</SelectItem>
                <SelectItem value="IN_PRODUCTION">In Production</SelectItem>
                <SelectItem value="COMPLETED">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mail Class
            </label>
            <Select
              value={filters.mailclass}
              onValueChange={(value) => updateFilter('mailclass', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All mail classes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All mail classes</SelectItem>
                <SelectItem value="First Class">First Class</SelectItem>
                <SelectItem value="Standard">Standard</SelectItem>
                <SelectItem value="Priority">Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Customer
            </label>
            <Input
              placeholder="Filter by customer name"
              value={filters.customer}
              onChange={(e) => updateFilter('customer', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>Active filters:</span>
            {filters.search && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Search: "{filters.search}"
              </span>
            )}
            {filters.status && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Status: {filters.status.replace('_', ' ')}
              </span>
            )}
            {filters.mailclass && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Mail Class: {filters.mailclass}
              </span>
            )}
            {filters.customer && (
              <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                Customer: "{filters.customer}"
              </span>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-4 w-4 mr-1" />
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}