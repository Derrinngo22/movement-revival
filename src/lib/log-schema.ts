import { z } from 'zod';

import { BODY_PARTS } from '@/data/body-parts';

const slugs = BODY_PARTS.map((p) => p.slug) as [string, ...string[]];

export const LOG_STATUSES = ['active', 'recovered'] as const;
export const STATUS_LABELS = { active: 'Ongoing', recovered: 'Recovered' } as const;

export const PersonInputSchema = z.object({ name: z.string().trim().min(1).max(40) });

export const LogInputSchema = z.object({
  personId: z.number().int().positive(),
  title: z.string().trim().min(2).max(120),
  bodyPart: z.enum(slugs),
  injurySlug: z.string().trim().min(1).max(120).nullable(),
  pain: z.number().int().min(0).max(10),
  status: z.enum(LOG_STATUSES),
  notes: z.string().trim().max(4000),
  startedOn: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM'),
});

export const LogUpdateInputSchema = z
  .object({
    authorId: z.number().int().positive(),
    note: z.string().trim().max(2000),
    pain: z.number().int().min(0).max(10).nullable(),
    status: z.enum(LOG_STATUSES).nullable(),
  })
  .refine((u) => u.note || u.pain !== null || u.status !== null, { message: 'Write a note or change pain/status.' });

export type LogInput = z.infer<typeof LogInputSchema>;
export type LogUpdateInput = z.infer<typeof LogUpdateInputSchema>;
