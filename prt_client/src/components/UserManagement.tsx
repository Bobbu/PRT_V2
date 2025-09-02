'use client';

import React, { useState, useEffect } from 'react';
import { User, Partner, UserContext } from '@/types/user';
import { userApi } from '@/lib/userApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import CreateUserDialog from './CreateUserDialog';
import CreatePartnerDialog from './CreatePartnerDialog';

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

  // Modal states
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showCreatePartner, setShowCreatePartner] = useState(false);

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
    if (!enabled) return <Badge variant="secondary">Disabled</Badge>;
    
    switch (status) {
      case 'CONFIRMED':
        return <Badge variant="default">Active</Badge>;
      case 'UNCONFIRMED':
        return <Badge variant="outline">Unconfirmed</Badge>;
      case 'FORCE_CHANGE_PASSWORD':
        return <Badge variant="destructive">Password Reset Required</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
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
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">User Management</h1>
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'users' ? 'default' : 'outline'}
            onClick={() => setActiveTab('users')}
          >
            Users
          </Button>
          <Button
            variant={activeTab === 'partners' ? 'default' : 'outline'}
            onClick={() => setActiveTab('partners')}
          >
            Partners
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {activeTab === 'users' && (
        <div>
          <div className="flex items-center gap-4 mb-6">
            <Select value={selectedPartner} onValueChange={handlePartnerFilter}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="All Partners" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Partners</SelectItem>
                {partners.map((partner) => (
                  <SelectItem key={partner.partner_id} value={partner.partner_id}>
                    {partner.partner_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button onClick={() => setShowCreateUser(true)}>
              Add User
            </Button>
            
            <Button onClick={loadData} variant="outline" disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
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
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.username} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {user.username}
                        </div>
                        <div className="text-sm text-gray-500">
                          {user.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getUserRole(user.groups)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {user.attributes.partner_company || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user.status, user.enabled)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.created).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Button variant="outline" size="sm" className="mr-2">
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm">
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && !loading && (
              <div className="p-8 text-center text-gray-500">
                No users found. {selectedPartner && "Try selecting a different partner or "}
                <button 
                  className="text-blue-600 hover:text-blue-800 underline"
                  onClick={() => setShowCreateUser(true)}
                >
                  create your first user
                </button>.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'partners' && userContext.is_admin && (
        <div>
          <div className="flex items-center gap-4 mb-6">
            <Button onClick={() => setShowCreatePartner(true)}>
              Add Partner
            </Button>
            
            <Button onClick={loadData} variant="outline" disabled={loading}>
              {loading ? 'Loading...' : 'Refresh'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partners.map((partner) => (
              <div key={partner.partner_id} className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-2">{partner.partner_name}</h3>
                <p className="text-sm text-gray-600 mb-4">ID: {partner.partner_id}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-gray-500">Users</span>
                  <Badge variant="outline">{partner.user_count}</Badge>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1">Groups:</p>
                  <div className="flex flex-wrap gap-1">
                    {partner.groups.map((group) => (
                      <Badge key={group} variant="secondary" className="text-xs">
                        {group.split('_').pop()}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handlePartnerFilter(partner.partner_id)}
                >
                  View Users
                </Button>
              </div>
            ))}
          </div>

          {partners.length === 0 && !loading && (
            <div className="p-8 text-center text-gray-500">
              No partners found. 
              <button 
                className="text-blue-600 hover:text-blue-800 underline ml-1"
                onClick={() => setShowCreatePartner(true)}
              >
                Create your first partner
              </button>.
            </div>
          )}
        </div>
      )}

      {activeTab === 'partners' && !userContext.is_admin && (
        <div className="p-8 text-center text-gray-500">
          <p>Only system administrators can manage partners.</p>
        </div>
      )}

      {/* Dialogs */}
      <CreateUserDialog
        isOpen={showCreateUser}
        onClose={() => setShowCreateUser(false)}
        onSuccess={loadData}
        partners={partners}
        defaultPartner={selectedPartner}
      />

      <CreatePartnerDialog
        isOpen={showCreatePartner}
        onClose={() => setShowCreatePartner(false)}
        onSuccess={loadData}
      />
    </div>
  );
}