import { getInjury } from '@/server/db';

/** GET /api/injuries/:slug → Injury */
export function GET(_request: Request, { slug }: Record<string, string>) {
  const injury = getInjury(slug);
  if (!injury) return Response.json({ error: 'Injury not found' }, { status: 404 });
  return Response.json(injury);
}
