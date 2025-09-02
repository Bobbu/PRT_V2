'use client';

import React, { useState } from 'react';
import UserManagement from '../components/UserManagement';
import { UserContext } from '../types/user';

export default function AdminPortal() {
  const [mockUser, setMockUser] = useState<UserContext>({
    username: 'admin',
    email: 'admin@example.com',
    groups: ['C2M_Admins'],
    is_admin: true,
    partner_company: null
  });
  
  const [mockToken] = useState('mock-jwt-token');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">User Management Portal</h1>
              <span className="ml-3 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                Demo Mode
              </span>
              {mockUser.is_admin && (
                <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                  System Admin
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                Welcome, {mockUser.username}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setMockUser({
                    username: 'admin',
                    email: 'admin@example.com',
                    groups: ['C2M_Admins'],
                    is_admin: true,
                    partner_company: null
                  })}
                  className={`px-3 py-1 rounded text-xs ${
                    mockUser.is_admin ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Admin
                </button>
                <button
                  onClick={() => setMockUser({
                    username: 'partner_user',
                    email: 'user@prints-r-us.com',
                    groups: ['prints_r_us_managers'],
                    is_admin: false,
                    partner_company: 'prints_r_us'
                  })}
                  className={`px-3 py-1 rounded text-xs ${
                    !mockUser.is_admin ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  Partner User
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Demo Mode</h3>
          <p className="text-sm text-blue-800">
            This is a simplified demo version of the User Management Portal. Use the Admin/Partner User buttons above to test different permission levels.
            The real version includes AWS Cognito authentication with secure login/logout.
          </p>
        </div>
        
        <UserManagement 
          userContext={mockUser} 
          token={mockToken}
        />
      </main>
    </div>
  );
}