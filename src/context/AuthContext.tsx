'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserSession, UserRole } from '@/types';
import { SESSION_KEY, SESSION_EXPIRY } from '@/utils/constants';
import * as api from '@/services/api';

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY);
      if (stored) {
        const session: UserSession = JSON.parse(stored);
        if (session.expiresAt > Date.now()) {
          setUser(session);
        } else {
          localStorage.removeItem(SESSION_KEY);
        }
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.login({ username, password });
      if (response.success && response.data) {
        const session: UserSession = {
          username: response.data.username,
          role: response.data.role as UserRole,
          loginTime: new Date().toISOString(),
          expiresAt: Date.now() + SESSION_EXPIRY,
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        setUser(session);
        return { success: true, message: 'Login berhasil!' };
      }
      return { success: false, message: response.message || 'Username atau password salah' };
    } catch {
      return { success: false, message: 'Gagal terhubung ke server' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'Admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
