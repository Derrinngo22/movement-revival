import type { z } from 'zod';

/** Parses a JSON body against a schema. Returns the data, or a 400 Response listing what's wrong. */
export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ data: z.infer<T> } | { error: Response }> {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return { error: Response.json({ error: 'Body must be JSON.' }, { status: 400 }) };
  }
  const result = schema.safeParse(json);
  if (!result.success) {
    const fields = result.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`);
    return { error: Response.json({ error: 'Some fields are missing or invalid.', fields }, { status: 400 }) };
  }
  return { data: result.data };
}
