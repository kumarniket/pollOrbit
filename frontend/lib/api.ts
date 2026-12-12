import { logger } from '@/lib/logger';

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${apiBaseUrl}/${path.replace(/^\/+/, '')}`;
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(apiUrl(path), init);
  if (!response.ok) {
    logger.error('API request returned an error response', new Error(`${response.status} ${response.statusText}`), {
      method: init?.method || 'GET',
      path,
    });
  }
  return response;
}
