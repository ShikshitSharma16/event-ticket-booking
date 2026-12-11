import type { AuthResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000';
const STORAGE_KEY = 'eventhub_auth';

/** Keeps the logged-in session (token + user) across page reloads. */
export const authStorage = {
  load(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthResponse) : null;
    } catch {
      return null;
    }
  },
  save(auth: AuthResponse) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

/** An error returned by the API, carrying its HTTP status and readable message. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Sends a JSON request with the stored token and throws ApiError on failure. */
export async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = authStorage.load()?.token;
  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message ?? 'Request failed');
  return data as T;
}