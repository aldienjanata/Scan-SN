'use client';

import React from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { APP_NAME } from '@/utils/constants';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Pengaturan</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Kelola pengaturan aplikasi</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* User Info */}
        <Card>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">👤 Informasi User</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm text-slate-500">Username</span>
              <span className="text-sm font-semibold text-slate-900 dark:text-white">{user?.username}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm text-slate-500">Role</span>
              <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold ${
                user?.role === 'Admin'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              }`}>
                {user?.role}
              </span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-500">Login Sejak</span>
              <span className="text-sm text-slate-900 dark:text-white">
                {user?.loginTime ? new Date(user.loginTime).toLocaleString('id-ID') : '-'}
              </span>
            </div>
          </div>
        </Card>

        {/* Theme */}
        <Card>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">🎨 Tampilan</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Mode Gelap</p>
              <p className="text-xs text-slate-500 mt-0.5">Aktifkan tema gelap untuk tampilan yang nyaman di mata</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                isDark ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                isDark ? 'translate-x-7' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </Card>

        {/* About */}
        <Card>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">ℹ️ Tentang Aplikasi</h3>
          <div className="space-y-2 text-sm text-slate-500">
            <p><strong className="text-slate-900 dark:text-white">{APP_NAME}</strong></p>
            <p>Sistem management serial number modem berbasis web app untuk warehouse Banyumas.</p>
            <p>Versi: 1.0.0</p>
            <p>Tech: Next.js + TypeScript + Google Sheets</p>
          </div>
        </Card>

        {/* Logout */}
        <Card>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">🚪 Sesi</h3>
          <p className="text-sm text-slate-500 mb-4">Keluar dari akun Anda saat ini</p>
          <Button variant="danger" onClick={logout}>
            Logout
          </Button>
        </Card>
      </div>
    </AppLayout>
  );
}
