import { z } from 'zod';

import { BODY_PARTS } from '@/data/body-parts';

const slugs = BODY_PARTS.map((p) => p.slug) as [string, ...string[]];

export const RehabPhaseSchema = z.object({
  title: z.string().min(1).describe('Short phase name with timing, e.g. "Protect (days 0–3)"'),
  goal: z.string().min(1).describe('One sentence: what this phase is for'),
  exercises: z.array(z.string().min(1)).min(1).describe('3–5 named exercises or actions'),
});

/** The editable content of an injury: what the form sends and what the AI drafts. */
export const InjuryInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  bodyParts: z.array(z.enum(slugs)).min(1).describe('Body part slugs this injury affects'),
  summary: z.string().trim().min(1).describe('One or two plain-language sentences'),
  symptoms: z.string().trim().min(1),
  causes: z.string().trim().min(1),
  redFlags: z.string().trim().min(1).describe('Signs that need a doctor or physio now'),
  rehab: z.array(RehabPhaseSchema).min(1).max(5),
  prevention: z.string().trim().min(1),
  sports: z.array(z.string().trim().min(1)).max(10),
});

export type InjuryInput = z.infer<typeof InjuryInputSchema>;
