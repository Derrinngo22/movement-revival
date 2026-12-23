import { sendJson } from '@/lib/api';

export { ApiError } from '@/lib/api';

/** Admin password for this app session (kept in memory only, never saved to disk). */
let password: string | null = null;

export const getAdminPassword = () => password;

/** Sends an admin request with the password header. Throws ApiError with the server's message. */
export function adminRequest<T>(
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
  pw: string | null = password,
): Promise<T> {
  return sendJson<T>(path, method, body, { 'x-admin-password': pw ?? '' });
}

/** Checks a password with the server and remembers it if correct. */
export async function signIn(pw: string): Promise<void> {
  await adminRequest('/api/admin/check', 'POST', undefined, pw);
  password = pw;
}
