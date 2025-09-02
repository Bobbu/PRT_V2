'use client';

import React, { useState, useEffect } from 'react';
import { User, Partner, UserContext } from '../types/user';
import { userApi } from '../lib/userApi';

interface UserManagementProps {
  userContext: UserContext | null;
  token: string | null;
}

export default function UserManagement({ userContext, token }: UserManagementProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'partners'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string>('');

  useEffect(() => {
    if (token) {
      userApi.setToken(token);
      loadData();
    }
  }, [token]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, partnersData] = await Promise.all([
        userApi.getUsers(selectedPartner || undefined),
        userApi.getPartners(),
      ]);
      setUsers(usersData.users);
      setPartners(partnersData.partners);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handlePartnerFilter = async (partnerId: string) => {
    setSelectedPartner(partnerId);
    setLoading(true);
    try {
      const usersData = await userApi.getUsers(partnerId || undefined);
      setUsers(usersData.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const getUserRole = (groups: string[]) => {
    if (groups.some(g => g.endsWith('_owner'))) return 'Owner';
    if (groups.some(g => g.endsWith('_managers'))) return 'Manager';
    if (groups.some(g => g.endsWith('_team_members'))) return 'Team Member';
    if (groups.includes('C2M_Admins')) return 'System Admin';
    return 'Unknown';
  };

  const getStatusBadge = (status: string, enabled: boolean) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    
    if (!enabled) return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>Disabled</span>;
    
    switch (status) {
      case 'CONFIRMED':
        return <span className={`${baseClasses} bg-green-100 text-green-800`}>Active</span>;
      case 'UNCONFIRMED':
        return <span className={`${baseClasses} bg-yellow-100 text-yellow-800`}>Unconfirmed</span>;
      case 'FORCE_CHANGE_PASSWORD':
        return <span className={`${baseClasses} bg-red-100 text-red-800`}>Password Reset Required</span>;
      default:
        return <span className={`${baseClasses} bg-gray-100 text-gray-800`}>{status}</span>;
    }
  };

  if (!userContext) {
    return (
      <div className="p-6 text-center">
        <h2 className="text-xl font-semibold mb-4">User Management</h2>
        <p>Please log in to access user management.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {loading && (
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-3">
          <div className="flex items-center text-blue-700">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-700 mr-3"></div>
            Loading data...
          </div>
        </div>
      )}
      
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 px-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Users ({users.length})
          </button>
          {userContext?.is_admin && (
            <button
              onClick={() => setActiveTab('partners')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'partners'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Partners ({partners.length})
            </button>
          )}
        </nav>
      </div>

      {error && (
        <div className="bg-red-50 border-b border-red-200 px-6 py-4">
          <div className="flex items-start">
            <div className="flex-1">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 text-xl leading-none"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="p-6">
          {/* Filters */}
          <div className="mb-6 flex items-center space-x-4">
            <select
              value={selectedPartner}
              onChange={(e) => handlePartnerFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Partners</option>
              {partners.map((partner) => (
                <option key={partner.partner_id} value={partner.partner_id}>
                  {partner.partner_name}
                </option>
              ))}
            </select>
            
            <button
              onClick={loadData}
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Refresh
            </button>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Partner
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.username} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getUserRole(user.groups)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.attributes?.partner_company || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge('CONFIRMED', user.enabled)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.created ? new Date(user.created).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && !loading && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Partners Tab */}
      {activeTab === 'partners' && userContext?.is_admin && (
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <div key={partner.partner_id} className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">{partner.partner_name}</h3>
                <p className="text-sm text-gray-600 mb-4">ID: {partner.partner_id}</p>
                <p className="text-xs text-gray-500">
                  Users: {partner.user_count || 0}
                </p>
              </div>
            ))}
            {partners.length === 0 && !loading && (
              <div className="col-span-full text-center text-gray-500 py-8">
                No partners found
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'partners' && !userContext?.is_admin && (
        <div className="p-8 text-center text-gray-500">
          <p>Only system administrators can view partners.</p>
        </div>
      )}
    </div>
  );
}