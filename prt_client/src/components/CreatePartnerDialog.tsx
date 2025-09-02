'use client';

import React, { useState, useEffect } from 'react';
import { CreatePartnerRequest } from '@/types/user';
import { userApi } from '@/lib/userApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CreatePartnerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreatePartnerDialog({ 
  isOpen, 
  onClose, 
  onSuccess 
}: CreatePartnerDialogProps) {
  const [formData, setFormData] = useState<CreatePartnerRequest>({
    partner_id: '',
    partner_name: '',
    owner_email: '',
    owner_name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        partner_id: '',
        partner_name: '',
        owner_email: '',
        owner_name: '',
      });
      setError(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Generate partner_id from partner_name if not provided
      const partnerId = formData.partner_id || 
        formData.partner_name.toLowerCase()
          .replace(/[^a-z0-9\s]/g, '')
          .replace(/\s+/g, '_');

      await userApi.createPartner({
        ...formData,
        partner_id: partnerId,
      });
      
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create partner');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreatePartnerRequest, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePartnerNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      partner_name: name,
      // Auto-generate partner_id if it's empty
      partner_id: prev.partner_id || name.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '_')
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <h2 className="text-xl font-semibold mb-4">Create New Partner</h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <Input
              type="text"
              value={formData.partner_name}
              onChange={(e) => handlePartnerNameChange(e.target.value)}
              placeholder="Acme Printing Co."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Partner ID
            </label>
            <Input
              type="text"
              value={formData.partner_id}
              onChange={(e) => handleInputChange('partner_id', e.target.value)}
              placeholder="acme_printing_co"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Unique identifier (lowercase, underscores only). Auto-generated from company name.
            </p>
          </div>

          <div className="border-t pt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Owner Account (Optional)
            </h3>
            <p className="text-xs text-gray-500 mb-3">
              Create an owner account for this partner. If left blank, you can add users later.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Name
                </label>
                <Input
                  type="text"
                  value={formData.owner_name || ''}
                  onChange={(e) => handleInputChange('owner_name', e.target.value)}
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Owner Email
                </label>
                <Input
                  type="email"
                  value={formData.owner_email || ''}
                  onChange={(e) => handleInputChange('owner_email', e.target.value)}
                  placeholder="john@acmeprinting.com"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Owner will receive a welcome email with login instructions.
                </p>
              </div>
            </div>
          </div>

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
              {loading ? 'Creating...' : 'Create Partner'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}