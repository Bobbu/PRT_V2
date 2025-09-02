'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface ViewModeToggleProps {
  viewMode: 'modern' | 'classic';
  onViewModeChange: (mode: 'modern' | 'classic') => void;
}

export function ViewModeToggle({ viewMode, onViewModeChange }: ViewModeToggleProps) {
  return (
    <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
      <Button
        variant={viewMode === 'modern' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onViewModeChange('modern')}
        className={viewMode === 'modern' ? '' : 'text-gray-600'}
      >
        Modern View
      </Button>
      <Button
        variant={viewMode === 'classic' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onViewModeChange('classic')}
        className={viewMode === 'classic' ? 'bg-orange-500 hover:bg-orange-600' : 'text-gray-600'}
      >
        Old School View
      </Button>
    </div>
  );
}