import { timingSafeEqual } from 'node:crypto';

/**
 * Admin check for write routes. The password lives in the ADMIN_PASSWORD env var on the
 * server; the app sends it in the `x-admin-password` header. Returns an error Response, or null if OK.
 */
export function requireAdmin(request: Request): Response | null {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return Response.json(
      { error: 'Admin is disabled: set ADMIN_PASSWORD in .env.local and restart the server.' },
      { status: 503 },
    );
  }
  const given = request.headers.get('x-admin-password') ?? '';
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return Response.json({ error: 'Wrong admin password.' }, { status: 401 });
  }
  return null;
}
