import { apiUrl } from '@/lib/api';

/** Admin password for this app session (kept in memory only, never saved to disk). */
let password: string | null = null;

export const getAdminPassword = () => password;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: string[] = [],
  ) {
    super(message);
  }
}

/** Sends an admin request with the password header. Throws ApiError with the server's message. */
export async function adminRequest<T>(
  path: string,
  method: 'POST' | 'PUT',
  body?: unknown,
  pw: string | null = password,
): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method,
    headers: { 'content-type': 'application/json', 'x-admin-password': pw ?? '' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? `Request failed (${res.status})`, res.status, json.fields);
  return json as T;
}

/** Checks a password with the server and remembers it if correct. */
export async function signIn(pw: string): Promise<void> {
  await adminRequest('/api/admin/check', 'POST', undefined, pw);
  password = pw;
}
