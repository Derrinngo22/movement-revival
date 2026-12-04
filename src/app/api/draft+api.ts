import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

import { BODY_PARTS } from '@/data/body-parts';
import { requireAdmin } from '@/server/admin';
import { draftInjury, DraftRefusedError } from '@/server/draft';
import { parseBody } from '@/server/http';

const slugs = BODY_PARTS.map((p) => p.slug) as [string, ...string[]];
const DraftRequest = z.object({
  name: z.string().trim().min(2).max(120),
  bodyParts: z.array(z.enum(slugs)).default([]),
  notes: z.string().max(2000).optional(),
});

/** POST /api/draft (admin) → AI-drafted injury fields for the form to review. */
export async function POST(request: Request) {
  const denied = requireAdmin(request);
  if (denied) return denied;
  const body = await parseBody(request, DraftRequest);
  if ('error' in body) return body.error;

  try {
    const draft = await draftInjury(body.data.name, body.data.bodyParts, body.data.notes);
    return Response.json(draft);
  } catch (error) {
    if (error instanceof DraftRefusedError) {
      return Response.json({ error: error.message }, { status: 422 });
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return Response.json({ error: 'Claude API key is missing or invalid (ANTHROPIC_API_KEY).' }, { status: 502 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Claude is rate limiting requests. Try again in a minute.' }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      return Response.json({ error: `Claude API error (${error.status}): ${error.message}` }, { status: 502 });
    }
    if (error instanceof Error && /api key|apiKey|authentication/i.test(error.message)) {
      // Thrown by the SDK before any request when no credentials are configured.
      return Response.json({ error: 'No Claude API key set. Add ANTHROPIC_API_KEY to .env.local.' }, { status: 502 });
    }
    console.error('[draft] failed:', error);
    return Response.json({ error: 'Drafting failed. Check the server logs.' }, { status: 500 });
  }
}
