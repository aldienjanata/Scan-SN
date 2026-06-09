'use client';

import React from 'react';
import type { ModemStatus } from '@/types';
import { getStatusColor } from '@/utils/helpers';

interface BadgeProps {
  status: ModemStatus;
  size?: 'sm' | 'md';
}

export default function Badge({ status, size = 'md' }: BadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1 font-semibold rounded-full
        ${getStatusColor(status)}
        ${sizeClasses[size]}
      `}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
