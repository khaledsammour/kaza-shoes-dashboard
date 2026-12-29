import axios from 'axios';
export const api = axios.create({
  baseURL: '/api/admin',
  headers: { 'X-Kaza-Request': '1', Accept: 'application/json' },
});
export async function read<T>(path: string): Promise<T> {
  return (await api.get<{ data: T }>(path)).data.data;
}
export function errorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const details = error.response?.data?.errors;
    if (details) return Object.values(details).flat().join(' ');
    return error.response?.data?.message || fallback;
  }
  return fallback;
}
