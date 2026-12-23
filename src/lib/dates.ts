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

/** Today's date in the user's time zone, as YYYY-MM-DD. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** "3 weeks" style duration since a YYYY-MM-DD date. */
export function sinceDate(ymd: string): string {
  const days = Math.max(0, Math.floor((Date.now() - new Date(ymd + 'T00:00:00').getTime()) / 86400000));
  if (days === 0) return 'today';
  if (days < 14) return `${days} day${days === 1 ? '' : 's'}`;
  if (days < 60) return `${Math.floor(days / 7)} weeks`;
  return `${Math.floor(days / 30)} months`;
}
