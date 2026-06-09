'use client';

import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { getHistory } from '@/services/api';
import type { LogEntry, ModemStatus } from '@/types';

export default function HistoryPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const res = await getHistory({ search, status: statusFilter, startDate, endDate, page, limit: 30 });
    if (res.success && res.data) {
      setLogs(res.data.items);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    }
    setLoading(false);
  }, [search, statusFilter, startDate, endDate, page]);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  useEffect(() => {
    const timer = setTimeout(() => setPage(1), 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, startDate, endDate]);

  const getActionBadge = (aksi: string) => {
    const colors: Record<string, string> = {
      INSERT: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
      UPDATE: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      DELETE: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    };
    return (
      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${colors[aksi] || 'bg-gray-100 text-gray-700'}`}>
        {aksi}
      </span>
    );
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">History Log</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Riwayat semua aktivitas • Total: {total}</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            placeholder="Cari SN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'Semua Aksi' },
              { value: 'INSERT', label: 'Insert' },
              { value: 'UPDATE', label: 'Update' },
              { value: 'DELETE', label: 'Delete' },
            ]}
          />
          <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} placeholder="Dari tanggal" />
          <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} placeholder="Sampai tanggal" />
        </div>
      </Card>

      {/* Timeline */}
      {loading ? (
        <FullPageSpinner message="Memuat history..." />
      ) : logs.length === 0 ? (
        <Card>
          <p className="text-center text-slate-400 py-12">Tidak ada log ditemukan</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {logs.map((log, idx) => (
            <Card key={idx} hover padding="sm">
              <div className="flex items-start gap-4">
                {/* Timeline dot */}
                <div className="flex flex-col items-center pt-1">
                  <div className={`w-3 h-3 rounded-full ${
                    log.aksi === 'INSERT' ? 'bg-emerald-500' :
                    log.aksi === 'UPDATE' ? 'bg-blue-500' : 'bg-red-500'
                  }`} />
                  {idx < logs.length - 1 && <div className="w-0.5 h-full bg-slate-200 dark:bg-slate-700 mt-1" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getActionBadge(log.aksi)}
                    <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">{log.serialNumber}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    {log.statusLama && (
                      <>
                        <Badge status={log.statusLama as ModemStatus} size="sm" />
                        <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                      </>
                    )}
                    {log.statusBaru && <Badge status={log.statusBaru as ModemStatus} size="sm" />}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{log.keterangan}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                    <span className="text-[10px] text-slate-400">oleh {log.user}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-xs text-slate-500">Halaman {page} dari {totalPages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>← Prev</Button>
                <Button size="sm" variant="ghost" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>Next →</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}
