import { cookies } from 'next/headers';
import { ApiResponse } from './api';

export function getServerApiBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL;
  }
  return 'http://127.0.0.1:5000/api';
}

export async function fetchServerApi<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    const headers: Record<string, string> = {
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const baseUrl = getServerApiBaseUrl();
    const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const response = await fetch(url, {
      ...options,
      headers,
      cache: options.cache || 'no-store', // Default to fresh SSR fetch
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Error ${response.status}: Terjadi kesalahan pada server.`,
        error: data.error,
      };
    }

    return data;
  } catch (error: any) {
    return {
      success: false,
      message: 'Gagal terhubung ke server API pada proses Server-Side Rendering.',
      error: error.message,
    };
  }
}

export const serverApi = {
  get: <T = any>(endpoint: string) => fetchServerApi<T>(endpoint, { method: 'GET' }),
  post: <T = any>(endpoint: string, body?: any) =>
    fetchServerApi<T>(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),
};
