/**
 * AI drafting with the Claude API. Server-only: the API key never reaches the app.
 */
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { BODY_PARTS } from '@/data/body-parts';
import { InjuryInputSchema, type InjuryInput } from '@/lib/injury-schema';

let client: Anthropic | null = null;
function getClient() {
  // Reads ANTHROPIC_API_KEY from the environment.
  client ??= new Anthropic();
  return client;
}

const SYSTEM = `You write entries for Movement Revival, an injury library for athletes.
Write like a sports physiotherapist explaining things to an athlete: plain language, specific, practical, no fluff.
Keep each text field to 1–3 sentences. Rehab has 2–4 progressive phases with rough timings and 3–5 named exercises each.
Red flags list the signs that mean the athlete should stop self-managing and see a doctor or physio.
Use these body part slugs only: ${BODY_PARTS.map((p) => `${p.slug} (${p.name})`).join(', ')}.
This is general education, not a diagnosis, so don't promise outcomes. If the injury name isn't a real sports injury, still return your best attempt at the closest real one and use its proper name.`;

export class DraftRefusedError extends Error {}

export async function draftInjury(name: string, bodyParts: string[], notes?: string): Promise<InjuryInput> {
  const ask = [
    `Draft an entry for: ${name}`,
    bodyParts.length ? `Body parts I picked: ${bodyParts.join(', ')} (adjust if wrong).` : '',
    notes?.trim() ? `My notes to include: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const response = await getClient().beta.messages.parse({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'medium', format: betaZodOutputFormat(InjuryInputSchema) },
    // On a safety decline, the API retries on Anthropic's recommended fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    messages: [{ role: 'user', content: ask }],
  });

  if (response.stop_reason === 'refusal') {
    throw new DraftRefusedError('Claude declined to draft this one. Try rewording the name.');
  }
  if (!response.parsed_output) {
    throw new Error(`Draft came back incomplete (stop reason: ${response.stop_reason}).`);
  }
  return response.parsed_output;
}
