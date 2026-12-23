/**
 * Small in-memory limit on writes per IP, so a bot can't flood the open friends' log.
 * Per server process (and per API route bundle), which is enough for this app.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_WRITES = 60;
const hits = new Map<string, number[]>();

export function rateLimit(request: Request): Response | null {
  // Caddy sets X-Forwarded-For; in local dev there's no proxy, so everyone shares one bucket.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_WRITES) {
    return Response.json({ error: 'Too many changes in a short time. Try again in a few minutes.' }, { status: 429 });
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // crude memory cap
  return null;
}
