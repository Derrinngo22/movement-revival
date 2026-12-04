import { InjuryInputSchema } from '@/lib/injury-schema';
import { requireAdmin } from '@/server/admin';
import { addInjury, DuplicateInjuryError, listInjuries } from '@/server/db';
import { parseBody } from '@/server/http';

/** GET /api/injuries?q=&bodyPart= → InjurySummary[] (A–Z) */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  return Response.json(
    listInjuries({
      q: params.get('q') ?? undefined,
      bodyPart: params.get('bodyPart') ?? undefined,
    }),
  );
}

/** POST /api/injuries (admin) → creates an injury, returns it with its slug. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const body = await parseBody(request, InjuryInputSchema);
  if ('error' in body) return body.error;
  try {
    return Response.json(addInjury(body.data), { status: 201 });
  } catch (error) {
    if (error instanceof DuplicateInjuryError) return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
}
