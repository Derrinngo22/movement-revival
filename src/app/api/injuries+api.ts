import { listInjuries } from '@/server/db';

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
