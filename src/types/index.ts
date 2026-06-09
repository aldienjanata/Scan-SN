// ============================================================
// Scan SN WS Banyumas - Type Definitions
// ============================================================

/** Status modem yang tersedia */
export type ModemStatus = 'Aman' | 'Rusak' | 'Dismantle';

/** Role user */
export type UserRole = 'Admin' | 'User';

/** Aksi yang tercatat di log */
export type LogAction = 'INSERT' | 'UPDATE' | 'DELETE';

// ============================================================
// Data Models
// ============================================================

/** Data serial number modem */
export interface SNData {
  serialNumber: string;
  status: ModemStatus;
  tanggalInput: string;
  jamInput: string;
  tanggalUpdate: string;
  jamUpdate: string;
  lastUpdatedBy: string;
  notes: string;
}

/** Log history entry */
export interface LogEntry {
  timestamp: string;
  serialNumber: string;
  aksi: LogAction;
  statusLama: string;
  statusBaru: string;
  user: string;
  keterangan: string;
}

/** User session data */
export interface UserSession {
  username: string;
  role: UserRole;
  loginTime: string;
  expiresAt: number;
}

// ============================================================
// API Types
// ============================================================

/** Standard API response wrapper */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

/** Stats response from dashboard */
export interface StatsData {
  totalAman: number;
  totalRusak: number;
  totalDismantle: number;
  totalKeseluruhan: number;
  recentActivity: LogEntry[];
}

/** Paginated data response */
export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Login request */
export interface LoginRequest {
  username: string;
  password: string;
}

/** Login response */
export interface LoginResponse {
  username: string;
  role: UserRole;
}

/** Submit SN request */
export interface SubmitSNRequest {
  serialNumber: string;
  status: ModemStatus;
  notes: string;
  user: string;
}

/** Delete SN request */
export interface DeleteSNRequest {
  serialNumber: string;
  user: string;
}

/** History filter params */
export interface HistoryFilter {
  search?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  page?: number;
  limit?: number;
}

/** Data filter params */
export interface DataFilter {
  search?: string;
  status?: ModemStatus | '';
  page?: number;
  limit?: number;
}

// ============================================================
// Component Props
// ============================================================

/** Toast notification types */
export type ToastType = 'success' | 'error' | 'warning' | 'info';

/** Toast notification */
export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message: string;
  duration?: number;
}

/** Scanner result */
export interface ScanResult {
  text: string;
  format: string;
}
