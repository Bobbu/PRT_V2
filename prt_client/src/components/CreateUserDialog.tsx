'use client';

import React, { useState, useEffect } from 'react';
import { Partner, CreateUserRequest } from '@/types/user';
import { userApi } from '@/lib/userApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

interface CreateUserDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  partners: Partner[];
  defaultPartner?: string;
}

export default function CreateUserDialog({ 
  isOpen, 
  onClose, 
  onSuccess, 
  partners, 
  defaultPartner 
}: CreateUserDialogProps) {
  const [formData, setFormData] = useState<CreateUserRequest>({
    email: '',
    role: 'team_members',
    partner_id: defaultPartner || '',
    send_invite: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        email: '',
        role: 'team_members',
        partner_id: defaultPartner || '',
        send_invite: true,
      });
      setError(null);
    }
  }, [isOpen, defaultPartner]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await userApi.createUser(formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateUserRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-xl font-semibold mb-4">Create New User</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="user@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Partner Company
            </label>
            <Select
              value={formData.partner_id}
              onValueChange={(value) => handleInputChange('partner_id', value)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a partner..." />
              </SelectTrigger>
              <SelectContent>
                {partners.map((partner) => (
                  <SelectItem key={partner.partner_id} value={partner.partner_id}>
                    {partner.partner_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <Select
              value={formData.role}
              onValueChange={(value) => handleInputChange('role', value as 'owner' | 'managers' | 'team_members')}
              required
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="team_members">Team Member</SelectItem>
                <SelectItem value="managers">Manager</SelectItem>
                <SelectItem value="owner">Owner</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">
              Owners can manage all users in their partner company. Managers can manage team members.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="send_invite"
              checked={formData.send_invite}
              onCheckedChange={(checked) => handleInputChange('send_invite', checked)}
            />
            <label htmlFor="send_invite" className="text-sm text-gray-700">
              Send welcome email with temporary password
            </label>
          </div>

          {!formData.send_invite && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Temporary Password
              </label>
              <Input
                type="password"
                value={formData.temporary_password || ''}
                onChange={(e) => handleInputChange('temporary_password', e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                User will be required to change this password on first login.
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1"
            >
              {loading ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}