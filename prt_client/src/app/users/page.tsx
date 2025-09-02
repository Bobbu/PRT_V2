'use client';

import React, { useState, useEffect } from 'react';
import UserManagement from '@/components/UserManagement';
import { UserContext } from '@/types/user';

// This is a placeholder - will be replaced with actual auth integration
const mockUserContext: UserContext = {
  username: 'admin',
  email: 'admin@example.com',
  groups: ['C2M_Admins'],
  is_admin: true,
  partner_company: null
};

const mockToken = 'mock-jwt-token'; // Will be replaced with actual JWT from Amplify

export default function UsersPage() {
  const [userContext, setUserContext] = useState<UserContext | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading user context - will be replaced with actual auth
    setTimeout(() => {
      setUserContext(mockUserContext);
      setToken(mockToken);
      setLoading(false);
    }, 500);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading user management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">PRT Admin</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {userContext?.username}
              </span>
              {userContext?.is_admin && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Admin
                </span>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <UserManagement userContext={userContext} token={token} />
      </main>
    </div>
  );
}