import type { ErrorResponse } from '../types';

const BASE_URL = 'http://localhost:8080';
const TOKEN_KEY = 'accessToken';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// 실패 응답을 상태 코드와 함께 던짐
export class ApiError extends Error {
  status: number;
  body: ErrorResponse | null;

  constructor(status: number, body: ErrorResponse | null) {
    super(body?.message ?? `요청에 실패했습니다. (${status})`);
    this.status = status;
    this.body = body;
  }
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  { withAuth = true }: { withAuth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  const token = tokenStorage.get();
  if (withAuth && token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let body: ErrorResponse | null = null;
    try {
      body = await res.json();
    } catch {
      body = null; // 시큐리티 401은 본문이 비어 있음
    }
    throw new ApiError(res.status, body);
  }

  return res.json() as Promise<T>;
}