'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import type { Toast, ToastType } from '@/types';
import { generateId } from '@/utils/helpers';

interface ToastContextType {
  toasts: Toast[];
  addToast: (type: ToastType, title: string, message: string, duration?: number) => void;
  removeToast: (id: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, message: string, duration: number = 4000) => {
      const id = generateId();
      const toast: Toast = { id, type, title, message, duration };
      setToasts((prev) => [...prev, toast]);

      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const success = useCallback(
    (title: string, message: string = '') => addToast('success', title, message),
    [addToast]
  );

  const error = useCallback(
    (title: string, message: string = '') => addToast('error', title, message, 6000),
    [addToast]
  );

  const warning = useCallback(
    (title: string, message: string = '') => addToast('warning', title, message, 5000),
    [addToast]
  );

  const info = useCallback(
    (title: string, message: string = '') => addToast('info', title, message),
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
