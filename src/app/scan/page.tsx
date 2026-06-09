'use client';

import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import AppLayout from '@/components/layout/AppLayout';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { submitSN, searchSN } from '@/services/api';
import { cleanSerialNumber, isValidSerialNumber } from '@/utils/helpers';
import type { ModemStatus, SNData } from '@/types';

const BarcodeScanner = dynamic(() => import('@/components/scanner/BarcodeScanner'), { ssr: false });

export default function ScanPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [serialNumber, setSerialNumber] = useState('');
  const [status, setStatus] = useState<ModemStatus>('Aman');
  const [notes, setNotes] = useState('');
  const [existingData, setExistingData] = useState<SNData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);

  const checkSN = useCallback(async (sn: string) => {
    const cleaned = cleanSerialNumber(sn);
    if (!isValidSerialNumber(cleaned)) return;

    setSerialNumber(cleaned);
    setIsSearching(true);
    setExistingData(null);
    setIsDuplicate(false);

    const res = await searchSN(cleaned);
    if (res.success && res.data) {
      setExistingData(res.data);
      setIsDuplicate(true);
      setStatus(res.data.status);
      setNotes(res.data.notes || '');
      toast.warning('SN Sudah Ada!', `Serial number ${cleaned} sudah terdaftar`);
    }
    setIsSearching(false);
  }, [toast]);

  const handleScanSuccess = useCallback((decodedText: string) => {
    toast.success('Scan Berhasil!', `Barcode terbaca: ${decodedText}`);
    setShowManual(true); // Auto close scanner
    checkSN(decodedText);
  }, [checkSN, toast]);

  const handleManualSubmit = () => {
    if (!isValidSerialNumber(serialNumber)) {
      toast.error('Error', 'Serial number tidak boleh kosong');
      return;
    }
    checkSN(serialNumber);
  };

  const handleSubmit = async () => {
    if (!isValidSerialNumber(serialNumber)) {
      toast.error('Error', 'Serial number tidak boleh kosong');
      return;
    }

    setIsSubmitting(true);
    const res = await submitSN({
      serialNumber: cleanSerialNumber(serialNumber),
      status,
      notes,
      user: user?.username || 'unknown',
    });

    if (res.success) {
      toast.success(isDuplicate ? 'Update Berhasil!' : 'Input Berhasil!',
        `SN ${cleanSerialNumber(serialNumber)} - Status: ${status}`);
      // Reset form
      setSerialNumber('');
      setNotes('');
      setExistingData(null);
      setIsDuplicate(false);
    } else {
      toast.error('Gagal!', res.message);
    }
    setIsSubmitting(false);
  };

  const handleReset = () => {
    setSerialNumber('');
    setNotes('');
    setExistingData(null);
    setIsDuplicate(false);
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Scan Serial Number</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Scan barcode atau input manual SN modem</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner Section */}
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">📷 Scanner</h2>
              <button
                onClick={() => setShowManual(!showManual)}
                className="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1"
              >
                {showManual ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    Buka Scanner
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Input Manual
                  </>
                )}
              </button>
            </div>

            {showManual ? (
              <div className="space-y-4">
                <Input
                  label="Serial Number"
                  placeholder="Masukkan serial number..."
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
                  icon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  }
                />
                <Button onClick={handleManualSubmit} isLoading={isSearching} className="w-full">
                  Cek Serial Number
                </Button>
              </div>
            ) : (
              <BarcodeScanner onScanSuccess={handleScanSuccess} />
            )}
          </Card>
        </div>

        {/* Form Section */}
        <div className="space-y-4">
          {/* Current SN Display */}
          {serialNumber && (
            <Card className={isDuplicate ? 'border-amber-400 dark:border-amber-600' : 'border-blue-400 dark:border-blue-600'}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Serial Number</h3>
                {isDuplicate && (
                  <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-full">
                    ⚠️ DUPLIKAT
                  </span>
                )}
              </div>
              <p className="text-xl font-mono font-bold text-slate-900 dark:text-white break-all">{serialNumber}</p>
              
              {isSearching && <Spinner size="sm" className="mt-3" />}
            </Card>
          )}

          {/* Existing Data Warning */}
          {existingData && (
            <Card className="border-amber-300 dark:border-amber-700 bg-amber-50/50 dark:bg-amber-950/20">
              <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400 mb-3">📋 Data Sebelumnya</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <Badge status={existingData.status} size="sm" />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal Input:</span>
                  <span className="font-medium text-slate-900 dark:text-white">{existingData.tanggalInput} {existingData.jamInput}</span>
                </div>
                {existingData.tanggalUpdate && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Update Terakhir:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{existingData.tanggalUpdate} {existingData.jamUpdate}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Updated By:</span>
                  <span className="font-medium text-slate-900 dark:text-white">{existingData.lastUpdatedBy}</span>
                </div>
              </div>
              <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                ⚠️ SN sudah ada. Anda hanya bisa mengubah status.
              </p>
            </Card>
          )}

          {/* Status & Notes Form */}
          <Card>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {isDuplicate ? '🔄 Update Status' : '📝 Input Data'}
            </h3>
            <div className="space-y-4">
              <Select
                label="Status Modem"
                value={status}
                onChange={(e) => setStatus(e.target.value as ModemStatus)}
                options={[
                  { value: 'Aman', label: '✅ Aman' },
                  { value: 'Rusak', label: '❌ Rusak' },
                  { value: 'Dismantle', label: '🔧 Dismantle' },
                ]}
              />

              <Input
                label="Catatan (Opsional)"
                placeholder="Tambahkan catatan..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <div className="flex gap-3">
                <Button onClick={handleSubmit} isLoading={isSubmitting} disabled={!serialNumber} className="flex-1">
                  {isDuplicate ? 'Update Status' : 'Simpan Data'}
                </Button>
                <Button variant="secondary" onClick={handleReset} type="button">
                  Reset
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
