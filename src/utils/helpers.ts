// ============================================================
// Scan SN WS Banyumas - Helper Utilities
// ============================================================

import { ModemStatus, SNData } from '@/types';

/**
 * Format date to Indonesian format DD/MM/YYYY
 */
export function formatDate(date: Date = new Date()): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Format time to HH:mm:ss
 */
export function formatTime(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${min}:${ss}`;
}

/**
 * Format timestamp to DD/MM/YYYY HH:mm:ss
 */
export function formatTimestamp(date: Date = new Date()): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

/**
 * Clean serial number (trim, uppercase)
 */
export function cleanSerialNumber(sn: string): string {
  return sn.trim().toUpperCase();
}

/**
 * Validate serial number is not empty
 */
export function isValidSerialNumber(sn: string): boolean {
  return cleanSerialNumber(sn).length > 0;
}

/**
 * Get status badge color class
 */
export function getStatusColor(status: ModemStatus): string {
  switch (status) {
    case 'Aman':
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
    case 'Rusak':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'Dismantle':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }
}

/**
 * Get status icon
 */
export function getStatusIcon(status: ModemStatus): string {
  switch (status) {
    case 'Aman':
      return '✅';
    case 'Rusak':
      return '❌';
    case 'Dismantle':
      return '🔧';
    default:
      return '❓';
  }
}

/**
 * Play beep sound
 */
export function playBeep(): void {
  try {
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 1200;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.3;
    
    oscillator.start();
    setTimeout(() => {
      oscillator.stop();
      audioContext.close();
    }, 150);
  } catch {
    // Silently fail if audio context not available
  }
}

/**
 * Trigger vibration if supported
 */
export function vibrate(duration: number = 200): void {
  try {
    if (navigator.vibrate) {
      navigator.vibrate(duration);
    }
  } catch {
    // Silently fail
  }
}

/**
 * Convert data array to CSV string
 */
export function convertToCSV(data: SNData[]): string {
  const headers = [
    'SERIAL_NUMBER',
    'STATUS',
    'TANGGAL_INPUT',
    'JAM_INPUT',
    'TANGGAL_UPDATE',
    'JAM_UPDATE',
    'LAST_UPDATED_BY',
    'NOTES',
  ];

  const rows = data.map((item) =>
    [
      item.serialNumber,
      item.status,
      item.tanggalInput,
      item.jamInput,
      item.tanggalUpdate,
      item.jamUpdate,
      item.lastUpdatedBy,
      item.notes,
    ]
      .map((val) => `"${(val || '').replace(/"/g, '""')}"`)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string = 'data_sn.csv'): void {
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, length: number = 20): string {
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}
