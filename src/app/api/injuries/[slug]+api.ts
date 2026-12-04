import { InjuryInputSchema } from '@/lib/injury-schema';
import { requireAdmin } from '@/server/admin';
import { getInjury, updateInjury } from '@/server/db';
import { parseBody } from '@/server/http';

/** GET /api/injuries/:slug → Injury */
export function GET(_request: Request, { slug }: Record<string, string>) {
  const injury = getInjury(slug);
  if (!injury) return Response.json({ error: 'Injury not found' }, { status: 404 });
  return Response.json(injury);
}

/** PUT /api/injuries/:slug (admin) → updates an injury, returns it. */
export async function PUT(request: Request, { slug }: Record<string, string>) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const body = await parseBody(request, InjuryInputSchema);
  if ('error' in body) return body.error;
  const injury = updateInjury(slug, body.data);
  if (!injury) return Response.json({ error: 'Injury not found' }, { status: 404 });
  return Response.json(injury);
}
