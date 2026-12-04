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
