'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import StatsCards from '@/components/dashboard/StatsCards';
import StatusPieChart from '@/components/dashboard/PieChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { getStats } from '@/services/api';
import type { StatsData } from '@/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    const res = await getStats();
    if (res.success && res.data) {
      setStats(res.data);
    } else {
      setStats({ totalAman: 0, totalRusak: 0, totalDismantle: 0, totalKeseluruhan: 0, recentActivity: [] });
    }
    setLoading(false);
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Overview status modem warehouse</p>
      </div>

      {loading ? (
        <FullPageSpinner message="Memuat dashboard..." />
      ) : stats ? (
        <div className="space-y-6">
          <StatsCards
            totalAman={stats.totalAman}
            totalRusak={stats.totalRusak}
            totalDismantle={stats.totalDismantle}
            totalKeseluruhan={stats.totalKeseluruhan}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <StatusPieChart
              totalAman={stats.totalAman}
              totalRusak={stats.totalRusak}
              totalDismantle={stats.totalDismantle}
            />
            <RecentActivity activities={stats.recentActivity} />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="/scan"
              className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 transition-all active:scale-[0.98]"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              <div>
                <p className="font-bold text-sm">Scan SN</p>
                <p className="text-xs opacity-80">Buka scanner</p>
              </div>
            </a>
            <a
              href="/data"
              className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">Data SN</p>
                <p className="text-xs text-slate-500">Lihat data</p>
              </div>
            </a>
            <a
              href="/history"
              className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900 dark:text-white">History</p>
                <p className="text-xs text-slate-500">Log aktivitas</p>
              </div>
            </a>
            <button
              onClick={loadStats}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all active:scale-[0.98]"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-slate-900 dark:text-white">Refresh</p>
                <p className="text-xs text-slate-500">Perbarui data</p>
              </div>
            </button>
          </div>
        </div>
      ) : null}
    </AppLayout>
  );
}
