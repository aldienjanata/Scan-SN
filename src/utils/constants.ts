// ============================================================
// Scan SN WS Banyumas - Application Constants
// ============================================================

/** Google Apps Script Web App URL - set in .env.local */
export const API_URL = process.env.NEXT_PUBLIC_GAS_URL || '';

/** Application name */
export const APP_NAME = 'Scan SN WS Banyumas';

/** Application description */
export const APP_DESCRIPTION = 'Sistem Management Serial Number Modem - WS Banyumas';

/** Session storage key */
export const SESSION_KEY = 'scan_sn_session';

/** Theme storage key */
export const THEME_KEY = 'scan_sn_theme';

/** Session expiry duration (24 hours in ms) */
export const SESSION_EXPIRY = 24 * 60 * 60 * 1000;

/** Default page size for pagination */
export const DEFAULT_PAGE_SIZE = 20;

/** Modem status options with colors */
export const STATUS_OPTIONS = [
  { value: 'Aman' as const, label: 'Aman', color: '#10B981', bgColor: '#D1FAE5', darkBgColor: '#064E3B' },
  { value: 'Rusak' as const, label: 'Rusak', color: '#EF4444', bgColor: '#FEE2E2', darkBgColor: '#7F1D1D' },
  { value: 'Dismantle' as const, label: 'Dismantle', color: '#F59E0B', bgColor: '#FEF3C7', darkBgColor: '#78350F' },
] as const;

/** Navigation menu items */
export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { href: '/scan', label: 'Scan SN', icon: 'scan' },
  { href: '/data', label: 'Data SN', icon: 'data' },
  { href: '/history', label: 'History', icon: 'history' },
  { href: '/settings', label: 'Settings', icon: 'settings' },
] as const;

/** Scanner configuration */
export const SCANNER_CONFIG = {
  fps: 10,
  qrbox: { width: 300, height: 150 },
  aspectRatio: 1.7777778,
  formatsToSupport: [
    0, // QR_CODE
    1, // AZTEC
    2, // CODABAR
    3, // CODE_39
    4, // CODE_93
    5, // CODE_128
    6, // DATA_MATRIX
    7, // MAXICODE
    8, // ITF
    9, // EAN_13
    10, // EAN_8
    11, // PDF_417
    12, // RSS_14
    13, // RSS_EXPANDED
    14, // UPC_A
    15, // UPC_E
    16, // UPC_EAN_EXTENSION
  ],
} as const;
