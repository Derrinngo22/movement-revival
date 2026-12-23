/** Friends' injury log: people, logs and their updates (server only). */
import type { InjuryLog, LogSummary, LogUpdate, Person } from '@/lib/types';
import type { LogInput, LogUpdateInput } from '@/lib/log-schema';
import { getDb } from '@/server/db';

export class NotFoundError extends Error {}

// ---------- people ----------

export function listPeople(): Person[] {
  return getDb()
    .prepare(
      `SELECT p.id, p.name,
         (SELECT COUNT(*) FROM logs l WHERE l.person_id = p.id AND l.status != 'recovered') AS openLogs
       FROM people p ORDER BY p.name COLLATE NOCASE`,
    )
    .all() as Person[];
}

/** Returns the person with this name (case-insensitive), creating them if new. */
export function getOrCreatePerson(name: string): Person {
  const db = getDb();
  db.prepare('INSERT OR IGNORE INTO people (name) VALUES (?)').run(name.trim());
  const row = db.prepare('SELECT id FROM people WHERE name = ?').get(name.trim()) as { id: number };
  return listPeople().find((p) => p.id === row.id)!;
}

function assertPerson(id: number) {
  if (!getDb().prepare('SELECT 1 FROM people WHERE id = ?').get(id)) throw new NotFoundError('Unknown person.');
}

// ---------- logs ----------

type LogRow = {
  id: number;
  person_id: number;
  person_name: string;
  title: string;
  body_part: string;
  injury_slug: string | null;
  injury_name: string | null;
  pain: number;
  status: LogSummary['status'];
  notes: string;
  started_on: string;
  created_at: string;
  updated_at: string;
  update_count: number;
};

const LOG_SELECT = `
  SELECT l.*, p.name AS person_name, i.name AS injury_name,
    (SELECT COUNT(*) FROM log_updates u WHERE u.log_id = l.id) AS update_count
  FROM logs l
  JOIN people p ON p.id = l.person_id
  LEFT JOIN injuries i ON i.slug = l.injury_slug`;

function toSummary(r: LogRow): LogSummary {
  return {
    id: r.id,
    personId: r.person_id,
    personName: r.person_name,
    title: r.title,
    bodyPart: r.body_part,
    injurySlug: r.injury_slug,
    injuryName: r.injury_name,
    pain: r.pain,
    status: r.status,
    startedOn: r.started_on,
    updatedAt: r.updated_at,
    updateCount: r.update_count,
  };
}

/** Open injuries first, then most recently updated. */
export function listLogs(opts: { personId?: number; bodyPart?: string } = {}): LogSummary[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (opts.personId) {
    where.push('l.person_id = ?');
    params.push(opts.personId);
  }
  if (opts.bodyPart) {
    where.push('l.body_part = ?');
    params.push(opts.bodyPart);
  }
  const sql = `${LOG_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY (l.status = 'recovered'), l.updated_at DESC, l.id DESC LIMIT 200`;
  return (getDb().prepare(sql).all(...params) as LogRow[]).map(toSummary);
}

export function getLog(id: number): InjuryLog | null {
  const db = getDb();
  const row = db.prepare(`${LOG_SELECT} WHERE l.id = ?`).get(id) as LogRow | undefined;
  if (!row) return null;
  const updates = db
    .prepare(
      `SELECT u.id, u.author_id AS authorId, p.name AS authorName, u.note, u.pain, u.status, u.created_at AS createdAt
       FROM log_updates u JOIN people p ON p.id = u.author_id
       WHERE u.log_id = ? ORDER BY u.created_at DESC, u.id DESC`,
    )
    .all(id) as LogUpdate[];
  return { ...toSummary(row), notes: row.notes, createdAt: row.created_at, updates };
}

export function addLog(data: LogInput): InjuryLog {
  assertPerson(data.personId);
  const { lastInsertRowid } = getDb()
    .prepare(
      `INSERT INTO logs (person_id, title, body_part, injury_slug, pain, status, notes, started_on)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(data.personId, data.title, data.bodyPart, data.injurySlug, data.pain, data.status, data.notes, data.startedOn);
  return getLog(Number(lastInsertRowid))!;
}

export function updateLog(id: number, data: LogInput): InjuryLog | null {
  assertPerson(data.personId);
  const { changes } = getDb()
    .prepare(
      `UPDATE logs SET person_id = ?, title = ?, body_part = ?, injury_slug = ?, pain = ?, status = ?, notes = ?,
         started_on = ?, updated_at = datetime('now')
       WHERE id = ?`,
    )
    .run(data.personId, data.title, data.bodyPart, data.injurySlug, data.pain, data.status, data.notes, data.startedOn, id);
  return changes ? getLog(id) : null;
}

export function deleteLog(id: number): boolean {
  return getDb().prepare('DELETE FROM logs WHERE id = ?').run(id).changes > 0;
}

/** Adds a check-in or comment. A new pain score or status also updates the log itself. */
export function addLogUpdate(logId: number, data: LogUpdateInput): InjuryLog | null {
  const db = getDb();
  if (!db.prepare('SELECT 1 FROM logs WHERE id = ?').get(logId)) return null;
  assertPerson(data.authorId);
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('INSERT INTO log_updates (log_id, author_id, note, pain, status) VALUES (?, ?, ?, ?, ?)').run(
      logId,
      data.authorId,
      data.note,
      data.pain,
      data.status,
    );
    db.prepare(
      `UPDATE logs SET pain = COALESCE(?, pain), status = COALESCE(?, status), updated_at = datetime('now')
       WHERE id = ?`,
    ).run(data.pain, data.status, logId);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  return getLog(logId);
}
