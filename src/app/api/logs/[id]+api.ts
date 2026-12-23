import { LogInputSchema } from '@/lib/log-schema';
import { requireAdmin } from '@/server/admin';
import { parseBody } from '@/server/http';
import { deleteLog, getLog, NotFoundError, updateLog } from '@/server/logs';
import { rateLimit } from '@/server/rate-limit';

const notFound = () => Response.json({ error: 'Log not found.' }, { status: 404 });

/** GET /api/logs/:id → InjuryLog with its updates */
export function GET(_request: Request, { id }: { id: string }) {
  const log = getLog(Number(id));
  return log ? Response.json(log) : notFound();
}

/** PUT /api/logs/:id → edits a log. */
export async function PUT(request: Request, { id }: { id: string }) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await parseBody(request, LogInputSchema);
  if ('error' in body) return body.error;
  try {
    const log = updateLog(Number(id), body.data);
    return log ? Response.json(log) : notFound();
  } catch (e) {
    if (e instanceof NotFoundError) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}

/** DELETE /api/logs/:id (admin password) → removes spam or mistakes. */
export function DELETE(request: Request, { id }: { id: string }) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  return deleteLog(Number(id)) ? new Response(null, { status: 204 }) : notFound();
}
