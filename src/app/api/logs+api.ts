import { LogInputSchema } from '@/lib/log-schema';
import { parseBody } from '@/server/http';
import { addLog, listLogs, NotFoundError } from '@/server/logs';
import { rateLimit } from '@/server/rate-limit';

/** GET /api/logs?person=&bodyPart= → LogSummary[] (open injuries first) */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  return Response.json(
    listLogs({
      personId: Number(params.get('person')) || undefined,
      bodyPart: params.get('bodyPart') ?? undefined,
    }),
  );
}

/** POST /api/logs → creates a log, returns it. */
export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await parseBody(request, LogInputSchema);
  if ('error' in body) return body.error;
  try {
    return Response.json(addLog(body.data), { status: 201 });
  } catch (e) {
    if (e instanceof NotFoundError) return Response.json({ error: e.message }, { status: 400 });
    throw e;
  }
}
