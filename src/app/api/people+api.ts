import { PersonInputSchema } from '@/lib/log-schema';
import { parseBody } from '@/server/http';
import { getOrCreatePerson, listPeople } from '@/server/logs';
import { rateLimit } from '@/server/rate-limit';

/** GET /api/people → Person[] (A–Z) */
export function GET() {
  return Response.json(listPeople());
}

/** POST /api/people { name } → the person with that name (created if new). */
export async function POST(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;
  const body = await parseBody(request, PersonInputSchema);
  if ('error' in body) return body.error;
  return Response.json(getOrCreatePerson(body.data.name), { status: 201 });
}
