// ============================================================
// Scan SN WS Banyumas - Google Apps Script API Client
// ============================================================

import { API_URL } from '@/utils/constants';
import type {
  ApiResponse,
  LoginRequest,
  LoginResponse,
  SNData,
  StatsData,
  SubmitSNRequest,
  DeleteSNRequest,
  LogEntry,
  PaginatedData,
  DataFilter,
  HistoryFilter,
} from '@/types';

/**
 * Base fetch wrapper for GAS API calls
 * Uses text/plain content-type to avoid CORS preflight
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function apiCall<T>(action: string, params: Record<string, any> = {}): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action,
        ...params,
      }),
    });

    const data = await response.json();
    return data as ApiResponse<T>;
  } catch (error) {
    console.error(`API Error [${action}]:`, error);
    return {
      success: false,
      message: 'Gagal terhubung ke server. Periksa koneksi internet Anda.',
      error: String(error),
    };
  }
}

/**
 * GET request to GAS API
 */
async function apiGet<T>(params: Record<string, string>): Promise<ApiResponse<T>> {
  try {
    const searchParams = new URLSearchParams(params);
    const url = `${API_URL}?${searchParams.toString()}`;
    
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
    });

    const data = await response.json();
    return data as ApiResponse<T>;
  } catch (error) {
    console.error('API GET Error:', error);
    return {
      success: false,
      message: 'Gagal terhubung ke server. Periksa koneksi internet Anda.',
      error: String(error),
    };
  }
}

// ============================================================
// Authentication
// ============================================================

export async function login(credentials: LoginRequest): Promise<ApiResponse<LoginResponse>> {
  return apiCall<LoginResponse>('login', credentials);
}

// ============================================================
// Dashboard
// ============================================================

export async function getStats(): Promise<ApiResponse<StatsData>> {
  return apiGet<StatsData>({ action: 'getStats' });
}

// ============================================================
// Serial Number Operations
// ============================================================

export async function submitSN(data: SubmitSNRequest): Promise<ApiResponse<SNData>> {
  return apiCall<SNData>('submitSN', data);
}

export async function searchSN(query: string): Promise<ApiResponse<SNData | null>> {
  return apiGet<SNData | null>({ action: 'searchSN', query });
}

export async function getAllData(filters: DataFilter): Promise<ApiResponse<PaginatedData<SNData>>> {
  const params: Record<string, string> = {
    action: 'getAllData',
    page: String(filters.page || 1),
    limit: String(filters.limit || 20),
  };
  if (filters.search) params.search = filters.search;
  if (filters.status) params.status = filters.status;
  
  return apiGet<PaginatedData<SNData>>(params);
}

export async function deleteSN(data: DeleteSNRequest): Promise<ApiResponse<void>> {
  return apiCall<void>('deleteSN', data);
}

export async function exportAllData(): Promise<ApiResponse<SNData[]>> {
  return apiGet<SNData[]>({ action: 'exportAll' });
}

// ============================================================
// History / Log
// ============================================================

export async function getHistory(filters: HistoryFilter): Promise<ApiResponse<PaginatedData<LogEntry>>> {
  const params: Record<string, string> = {
    action: 'getHistory',
    page: String(filters.page || 1),
    limit: String(filters.limit || 20),
  };
  if (filters.search) params.search = filters.search;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (filters.status) params.status = filters.status;

  return apiGet<PaginatedData<LogEntry>>(params);
}
