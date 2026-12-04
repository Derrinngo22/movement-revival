import { requireAdmin } from '@/server/admin';

/** POST /api/admin/check: 200 if the x-admin-password header is right. */
export function POST(request: Request) {
  return requireAdmin(request) ?? Response.json({ ok: true });
}
