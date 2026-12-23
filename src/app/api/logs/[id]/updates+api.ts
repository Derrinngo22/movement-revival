import { LogUpdateInputSchema } from '@/lib/log-schema';
import { parseBody } from '@/server/http';
import { addLogUpdate, NotFoundError } from '@/server/logs';
import { rateLimit } from '@/server/rate-limit';

/** POST /api/logs/:id/updates → adds a check-in or comment, returns the updated log. */
export async function POST(request: Request, { id }: { id: string }) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await parseBody(request, LogUpdateInputSchema);
  if ('error' in body) return body.error;
  try {
    const log = addLogUpdate(Number(id), body.data);
    return log ? Response.json(log, { status: 201 }) : Response.json({ error: 'Log not found.' }, { status: 404 });
  } catch (e) {
    if (e instanceof NotFoundError) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
