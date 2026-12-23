/**
 * Builds a URL for the app's API routes.
 * Web uses relative URLs. Native apps need EXPO_PUBLIC_API_URL (e.g. https://your-vm.example.com
 * or http://<your-computer-LAN-IP>:8081 during development).
 */
export function apiUrl(path: string): string {
  const base = process.env.EXPO_PUBLIC_API_URL ?? '';
  return `${base.replace(/\/$/, '')}${path}`;
}

export async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path));
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${path}`);
  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: string[] = [],
  ) {
    super(message);
  }
}

/** Sends JSON to an API route. Throws ApiError with the server's message and any invalid fields. */
export async function sendJson<T>(
  path: string,
  method: 'POST' | 'PUT' | 'DELETE',
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method,
    headers: { 'content-type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = res.status === 204 ? {} : await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(json.error ?? `Request failed (${res.status})`, res.status, json.fields);
  return json as T;
}
