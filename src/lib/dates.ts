/** SQLite stores UTC as "YYYY-MM-DD HH:MM:SS"; make it parseable everywhere. */
const parseUtc = (s: string) => new Date(s.replace(' ', 'T') + 'Z');

export function timeAgo(sqliteUtc: string): string {
  const mins = Math.round((Date.now() - parseUtc(sqliteUtc).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return parseUtc(sqliteUtc).toLocaleDateString();
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** This month in the user's time zone, as YYYY-MM. */
export function thisMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** "2026-03" → "Mar 2026". */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[m - 1] ?? '?'} ${y}`;
}

/** How long ago a YYYY-MM month was: "this month", "3 months", "2 years". */
export function sinceMonth(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const now = new Date();
  const months = Math.max(0, (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m));
  if (months === 0) return 'this month';
  if (months < 24) return `${months} month${months === 1 ? '' : 's'}`;
  return `${Math.floor(months / 12)} years`;
}
