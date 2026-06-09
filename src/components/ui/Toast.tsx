'use client';

import React from 'react';
import { useToast } from '@/context/ToastContext';
import type { ToastType } from '@/types';

const icons: Record<ToastType, React.ReactNode> = {
  success: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  ),
  error: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  warning: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
};

const typeStyles: Record<ToastType, { iconBg: string; border: string; glow: string; text: string }> = {
  success: {
    iconBg: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200/60 dark:border-emerald-500/30',
    glow: 'shadow-emerald-500/10 dark:shadow-emerald-500/5',
    text: 'text-emerald-700 dark:text-emerald-400'
  },
  error: {
    iconBg: 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400',
    border: 'border-red-200/60 dark:border-red-500/30',
    glow: 'shadow-red-500/10 dark:shadow-red-500/5',
    text: 'text-red-700 dark:text-red-400'
  },
  warning: {
    iconBg: 'bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400',
    border: 'border-amber-200/60 dark:border-amber-500/30',
    glow: 'shadow-amber-500/10 dark:shadow-amber-500/5',
    text: 'text-amber-700 dark:text-amber-400'
  },
  info: {
    iconBg: 'bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400',
    border: 'border-blue-200/60 dark:border-blue-500/30',
    glow: 'shadow-blue-500/10 dark:shadow-blue-500/5',
    text: 'text-blue-700 dark:text-blue-400'
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-3 w-[calc(100%-2rem)] max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            pointer-events-auto
            flex items-start gap-3.5 p-4
            bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
            border ${typeStyles[toast.type].border}
            rounded-2xl shadow-xl ${typeStyles[toast.type].glow}
            animate-slideDown
            transition-all duration-300 ease-out
          `}
        >
          <div className={`flex-shrink-0 p-2 rounded-full ${typeStyles[toast.type].iconBg}`}>
            {icons[toast.type]}
          </div>
          <div className="flex-1 min-w-0 pt-0.5">
            <p className={`text-[15px] font-bold ${typeStyles[toast.type].text}`}>
              {toast.title}
            </p>
            {toast.message && (
              <p className="text-[13px] font-medium text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {toast.message}
              </p>
            )}
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="flex-shrink-0 p-1.5 -mr-1.5 -mt-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
