'use client';

import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { getAllData, deleteSN, exportAllData, submitSN } from '@/services/api';
import { convertToCSV, downloadCSV } from '@/utils/helpers';
import type { SNData, ModemStatus } from '@/types';

export default function DataPage() {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<SNData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<SNData | null>(null);
  const [editTarget, setEditTarget] = useState<SNData | null>(null);
  const [editStatus, setEditStatus] = useState<ModemStatus>('Aman');
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await getAllData({ search, status: statusFilter as ModemStatus | '', page, limit: 20 });
    if (res.success && res.data) {
      setData(res.data.items);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    }
    setLoading(false);
  }, [search, statusFilter, page]);

  useEffect(() => { loadData(); }, [loadData]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const handleExport = async () => {
    setIsExporting(true);
    const res = await exportAllData();
    if (res.success && res.data) {
      const csv = convertToCSV(res.data);
      downloadCSV(csv, `data_sn_${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success('Export Berhasil!', 'File CSV berhasil didownload');
    } else {
      toast.error('Export Gagal', res.message);
    }
    setIsExporting(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const res = await deleteSN({ serialNumber: deleteTarget.serialNumber, user: user?.username || '' });
    if (res.success) {
      toast.success('Hapus Berhasil', `SN ${deleteTarget.serialNumber} telah dihapus`);
      setDeleteTarget(null);
      loadData();
    } else {
      toast.error('Gagal Menghapus', res.message);
    }
    setIsDeleting(false);
  };

  const handleEditStatus = async () => {
    if (!editTarget) return;
    setIsUpdating(true);
    const res = await submitSN({
      serialNumber: editTarget.serialNumber,
      status: editStatus,
      notes: editTarget.notes,
      user: user?.username || '',
    });
    if (res.success) {
      toast.success('Update Berhasil', `Status ${editTarget.serialNumber} → ${editStatus}`);
      setEditTarget(null);
      loadData();
    } else {
      toast.error('Update Gagal', res.message);
    }
    setIsUpdating(false);
  };

  return (
    <AppLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Data Serial Number</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Total: {total} data terdaftar</p>
        </div>
        {isAdmin && (
          <Button onClick={handleExport} isLoading={isExporting} variant="outline" size="sm"
            icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}>
            Export CSV
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Cari serial number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'Semua Status' },
                { value: 'Aman', label: '✅ Aman' },
                { value: 'Rusak', label: '❌ Rusak' },
                { value: 'Dismantle', label: '🔧 Dismantle' },
              ]}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <FullPageSpinner message="Memuat data..." />
      ) : (
        <Card padding="none">
          <div className="table-container">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Serial Number</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 hidden md:table-cell">Tanggal Input</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 hidden lg:table-cell">Update Terakhir</th>
                  <th className="text-left px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 hidden lg:table-cell">User</th>
                  <th className="text-right px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-slate-400">Tidak ada data ditemukan</td>
                  </tr>
                ) : (
                  data.map((item) => (
                    <tr key={item.serialNumber} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-slate-900 dark:text-white">{item.serialNumber}</td>
                      <td className="px-4 py-3"><Badge status={item.status} size="sm" /></td>
                      <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{item.tanggalInput} {item.jamInput}</td>
                      <td className="px-4 py-3 text-slate-500 hidden lg:table-cell">{item.tanggalUpdate || '-'}</td>
                      <td className="px-4 py-3 text-slate-500 hidden lg:table-cell">{item.lastUpdatedBy}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { setEditTarget(item); setEditStatus(item.status); }}
                            className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 text-blue-600 dark:text-blue-400 transition-colors"
                            title="Edit Status"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => setDeleteTarget(item)}
                              className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 transition-colors"
                              title="Hapus"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500">Halaman {page} dari {totalPages}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
                  ← Prev
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                  Next →
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Delete Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Konfirmasi Hapus" size="sm">
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
          Apakah Anda yakin ingin menghapus <strong className="text-slate-900 dark:text-white">{deleteTarget?.serialNumber}</strong>? Aksi ini tidak dapat dibatalkan.
        </p>
        <div className="flex gap-3">
          <Button variant="danger" onClick={handleDelete} isLoading={isDeleting} className="flex-1">Hapus</Button>
          <Button variant="secondary" onClick={() => setDeleteTarget(null)} className="flex-1">Batal</Button>
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Status" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">SN: <strong className="text-slate-900 dark:text-white font-mono">{editTarget?.serialNumber}</strong></p>
          <Select
            label="Status Baru"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as ModemStatus)}
            options={[
              { value: 'Aman', label: '✅ Aman' },
              { value: 'Rusak', label: '❌ Rusak' },
              { value: 'Dismantle', label: '🔧 Dismantle' },
            ]}
          />
          <div className="flex gap-3">
            <Button onClick={handleEditStatus} isLoading={isUpdating} className="flex-1">Update</Button>
            <Button variant="secondary" onClick={() => setEditTarget(null)} className="flex-1">Batal</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
