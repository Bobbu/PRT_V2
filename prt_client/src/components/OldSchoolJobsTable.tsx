'use client';

import React from 'react';
import { Job } from '@/types/job';

interface ExtendedJob extends Job {
  scheduledDate: string;
}

interface OldSchoolJobsTableProps {
  jobs: ExtendedJob[];
  selectedJobs: Set<string>;
  onSelectionChange: (jobId: string, selected: boolean) => void;
  onSelectAll: (selected: boolean) => void;
  onResumeSelected: () => void;
  isLoading: boolean;
  partnerCompany?: string;
  username?: string;
}

export function OldSchoolJobsTable({
  jobs,
  selectedJobs,
  onSelectionChange,
  onSelectAll,
  onResumeSelected,
  isLoading,
  partnerCompany,
  username,
}: OldSchoolJobsTableProps) {
  const allSelected = jobs.length > 0 && jobs.every(job => selectedJobs.has(job.id));
  const someSelected = jobs.some(job => selectedJobs.has(job.id));

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit' 
    }).replace(/\//g, '-');
  };

  return (
    <div className="old-school-container" style={{ fontFamily: 'Arial, sans-serif' }}>
      <style jsx>{`
        .old-school-container {
          background: #f5f5f5;
          min-height: 100vh;
        }
        .header-bar {
          background: linear-gradient(to bottom, #e09336, #d88326);
          padding: 8px 15px;
          border-bottom: 2px solid #c77316;
        }
        .nav-tabs {
          display: flex;
          gap: 0;
          margin-top: 8px;
        }
        .nav-tab {
          background: #f0f0f0;
          border: 1px solid #ccc;
          border-bottom: none;
          padding: 5px 15px;
          cursor: pointer;
          color: #666;
          font-size: 12px;
        }
        .nav-tab.active {
          background: white;
          color: #e09336;
          font-weight: bold;
        }
        .old-table {
          width: 100%;
          background: white;
          border-collapse: collapse;
          font-size: 12px;
        }
        .old-table th {
          background: #e09336;
          color: white;
          text-align: left;
          padding: 6px 8px;
          font-weight: normal;
          font-size: 11px;
          border-right: 1px solid #d88326;
        }
        .old-table th:last-child {
          border-right: none;
        }
        .old-table td {
          padding: 4px 8px;
          border-bottom: 1px solid #e8e8e8;
          color: #333;
        }
        .old-table tr:nth-child(even) {
          background: #f9f9f9;
        }
        .old-table tr:hover {
          background: #f0f0f0;
        }
        .dropdown-select {
          background: white;
          border: 1px solid #999;
          padding: 2px 4px;
          font-size: 11px;
          margin-bottom: 10px;
        }
        .action-buttons {
          margin: 10px 0;
        }
        .old-button {
          background: #e09336;
          color: white;
          border: 1px solid #c77316;
          padding: 4px 12px;
          cursor: pointer;
          font-size: 11px;
          margin-right: 5px;
        }
        .old-button:hover {
          background: #d88326;
        }
        .old-button:disabled {
          background: #ccc;
          border-color: #aaa;
          cursor: not-allowed;
        }
        .status-text {
          font-size: 11px;
          color: #666;
        }
        .checkbox-cell {
          width: 30px;
          text-align: center;
        }
      `}</style>

      <div className="header-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}>
              📦
            </span>
            <div>
              <div style={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>
                Inspire
              </div>
              <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
                Automation
              </div>
            </div>
          </div>
          <div style={{ marginLeft: 'auto', color: 'white', fontSize: '11px' }}>
            {username || 'demo.user'} | {partnerCompany?.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Partner'}
          </div>
        </div>
      </div>

      <div className="nav-tabs">
        <div className="nav-tab">Dashboard</div>
        <div className="nav-tab">Error Jobs</div>
        <div className="nav-tab active">Objects View</div>
      </div>

      <div style={{ background: 'white', padding: '15px' }}>
        <div style={{ marginBottom: '10px' }}>
          <label style={{ fontSize: '11px', marginRight: '8px' }}>
            <select className="dropdown-select" defaultValue="scheduled">
              <option value="scheduled">Printcomm Scheduled Jobs</option>
              <option value="all">All Jobs</option>
              <option value="error">Error Jobs</option>
            </select>
          </label>
          
          <button className="old-button" style={{ marginLeft: '10px' }}>Refresh</button>
          <button className="old-button">Cancel</button>
          <button 
            className="old-button" 
            onClick={onResumeSelected}
            disabled={!someSelected}
          >
            Resubmit
          </button>
          <button className="old-button">Unhold</button>
          <button className="old-button">Delete</button>
          <button 
            className="old-button" 
            onClick={onResumeSelected}
            disabled={!someSelected}
            style={{ fontWeight: 'bold' }}
          >
            Resume
          </button>
          <button className="old-button">Pause</button>
        </div>

        {isLoading ? (
          <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
            Loading...
          </div>
        ) : (
          <table className="old-table">
            <thead>
              <tr>
                <th className="checkbox-cell">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => onSelectAll(e.target.checked)}
                  />
                </th>
                <th>productSku</th>
                <th>Color</th>
                <th>Complete-Date</th>
                <th>Post-Office-Number</th>
                <th>Mail-Class</th>
                <th>Quantity</th>
                <th>Scheduled-Date</th>
                <th>duplex</th>
                <th>paperType</th>
                <th>status</th>
                <th>ID</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                // Map modern status to legacy status display
                const getLegacyStatus = (status: string) => {
                  switch(status) {
                    case 'PENDING_APPROVAL':
                      return 'send to print center';
                    case 'IN_PRODUCTION':
                      return 'printing';
                    case 'PRINTED':
                      return 'printed';
                    case 'MAILED':
                      return 'mailed';
                    default:
                      return 'processing';
                  }
                };

                // Map paper type to legacy format
                const getLegacyPaperType = (paperType: string) => {
                  if (paperType.includes('20lb')) return '100_MATTE_COATED_WHITE_COVER';
                  if (paperType.includes('24lb')) return '100_GLOSS_COATED_WHITE_COVER';
                  if (paperType.includes('Cream')) return '100_MATTE_CREAM_COVER';
                  return '100_MATTE_COATED_WHITE_COVER';
                };

                // Generate product SKU based on job type
                const getProductSku = (jobName: string) => {
                  if (jobName.toLowerCase().includes('statement')) return 'ED65-PM';
                  if (jobName.toLowerCase().includes('catalog')) return 'ED65-PM-RTM';
                  if (jobName.toLowerCase().includes('notice')) return 'ED65-PM';
                  return 'ED65-PM';
                };

                return (
                  <tr key={job.id}>
                    <td className="checkbox-cell">
                      <input
                        type="checkbox"
                        checked={selectedJobs.has(job.id)}
                        onChange={(e) => onSelectionChange(job.id, e.target.checked)}
                      />
                    </td>
                    <td>{getProductSku(job.job_name)}</td>
                    <td>FULL_COLOR</td>
                    <td>&lt;empty&gt;</td>
                    <td>{job.id.replace('job_', '89')}</td>
                    <td>{job.mailclass === 'First Class' ? 'EDDM_INDICA_PAID' : 'EDDM_NON_PROFIT'}</td>
                    <td>{job.quantity}</td>
                    <td>{formatDate(job.scheduledDate)}</td>
                    <td>true</td>
                    <td>{getLegacyPaperType(job.paper_type)}</td>
                    <td>
                      <span className="status-text">
                        {getLegacyStatus(job.status)}
                      </span>
                    </td>
                    <td title={job.id}>082_{job.id.replace('job_', '')}_081525...</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <div style={{ marginTop: '10px', fontSize: '11px', color: '#666' }}>
          Showing {jobs.length} jobs
        </div>
      </div>
    </div>
  );
}