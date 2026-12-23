/**
 * Server-only SQLite access (runs in API routes, never in the app bundle).
 * Uses Node's built-in `node:sqlite`, so there are no native modules to compile on the VM.
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { BODY_PARTS } from '@/data/body-parts';
import { SEED_INJURIES } from '@/data/seed-injuries';
import type { BodyPart, Injury, InjurySummary, NewInjury } from '@/lib/types';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS body_parts (
  id    INTEGER PRIMARY KEY,
  slug  TEXT NOT NULL UNIQUE,
  name  TEXT NOT NULL,
  view  TEXT NOT NULL CHECK (view IN ('front', 'back'))
);

CREATE TABLE IF NOT EXISTS injuries (
  id          INTEGER PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  summary     TEXT NOT NULL DEFAULT '',
  symptoms    TEXT NOT NULL DEFAULT '',
  causes      TEXT NOT NULL DEFAULT '',
  red_flags   TEXT NOT NULL DEFAULT '',
  rehab       TEXT NOT NULL DEFAULT '[]',  -- JSON: RehabPhase[]
  prevention  TEXT NOT NULL DEFAULT '',
  sports      TEXT NOT NULL DEFAULT '[]',  -- JSON: string[]
  image_path  TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS injury_body_parts (
  injury_id     INTEGER NOT NULL REFERENCES injuries(id) ON DELETE CASCADE,
  body_part_id  INTEGER NOT NULL REFERENCES body_parts(id) ON DELETE CASCADE,
  PRIMARY KEY (injury_id, body_part_id)
);

-- Friends' injury log. Anyone with the link can read and write (no accounts, by design).
CREATE TABLE IF NOT EXISTS people (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE COLLATE NOCASE,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS logs (
  id           INTEGER PRIMARY KEY,
  person_id    INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  body_part    TEXT NOT NULL,
  injury_slug  TEXT,              -- optional link to the library
  pain         INTEGER NOT NULL CHECK (pain BETWEEN 0 AND 10),
  status       TEXT NOT NULL CHECK (status IN ('active', 'healing', 'recovered')),
  notes        TEXT NOT NULL DEFAULT '',
  started_on   TEXT NOT NULL,     -- YYYY-MM
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS log_updates (
  id          INTEGER PRIMARY KEY,
  log_id      INTEGER NOT NULL REFERENCES logs(id) ON DELETE CASCADE,
  author_id   INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  note        TEXT NOT NULL DEFAULT '',
  pain        INTEGER CHECK (pain BETWEEN 0 AND 10),
  status      TEXT CHECK (status IN ('active', 'healing', 'recovered')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;
  const file = resolve(process.env.DB_PATH ?? 'data/movement-revival.db');
  mkdirSync(dirname(file), { recursive: true });
  const conn = new DatabaseSync(file);
  try {
    // Wait (instead of failing) if another connection, e.g. a second API route bundle, holds the lock.
    conn.exec('PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    conn.exec(SCHEMA);
    seedBodyParts(conn);
    seedInjuries(conn);
    conn.exec("UPDATE logs SET status = 'active' WHERE status = 'healing'; UPDATE log_updates SET status = 'active' WHERE status = 'healing';");
    // Start dates used to be YYYY-MM-DD; only the month is kept now.
    conn.exec('UPDATE logs SET started_on = substr(started_on, 1, 7) WHERE length(started_on) > 7;');
  } catch (e) {
    // Don't cache a half-initialised connection: close it so the next request retries setup.
    conn.close();
    console.error('[db] setup failed:', e);
    throw e;
  }
  db = conn;
  return db;
}

/** Keeps the body_parts table in sync with src/data/body-parts.ts (safe to run every start). */
function seedBodyParts(conn: DatabaseSync) {
  const upsert = conn.prepare(
    `INSERT INTO body_parts (slug, name, view) VALUES (?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET name = excluded.name, view = excluded.view`,
  );
  for (const p of BODY_PARTS) upsert.run(p.slug, p.name, p.view);
}

export function listBodyParts(): BodyPart[] {
  return getDb()
    .prepare('SELECT slug, name, view FROM body_parts ORDER BY name')
    .all() as BodyPart[];
}

export function getBodyPart(slug: string): BodyPart | null {
  return (getDb().prepare('SELECT slug, name, view FROM body_parts WHERE slug = ?').get(slug) as
    | BodyPart
    | undefined) ?? null;
}

// ---------- injuries ----------

type InjuryRow = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  symptoms: string;
  causes: string;
  red_flags: string;
  rehab: string;
  prevention: string;
  sports: string;
  image_path: string | null;
  body_parts: string | null; // comma-separated slugs from GROUP_CONCAT
  created_at: string;
  updated_at: string;
};

const INJURY_SELECT = `
  SELECT i.*, GROUP_CONCAT(bp.slug) AS body_parts
  FROM injuries i
  LEFT JOIN injury_body_parts ibp ON ibp.injury_id = i.id
  LEFT JOIN body_parts bp ON bp.id = ibp.body_part_id`;

function toInjury(r: InjuryRow): Injury {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    symptoms: r.symptoms,
    causes: r.causes,
    redFlags: r.red_flags,
    rehab: JSON.parse(r.rehab),
    prevention: r.prevention,
    sports: JSON.parse(r.sports),
    imagePath: r.image_path,
    bodyParts: r.body_parts ? r.body_parts.split(',') : [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function toSummary(i: Injury): InjurySummary {
  return { slug: i.slug, name: i.name, summary: i.summary, bodyParts: i.bodyParts };
}

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Lists injuries A–Z, optionally filtered by body part slug and/or a search term. */
export function listInjuries(opts: { bodyPart?: string; q?: string } = {}): InjurySummary[] {
  const where: string[] = [];
  const params: string[] = [];
  if (opts.bodyPart) {
    where.push(`i.id IN (SELECT ibp2.injury_id FROM injury_body_parts ibp2
                JOIN body_parts bp2 ON bp2.id = ibp2.body_part_id WHERE bp2.slug = ?)`);
    params.push(opts.bodyPart);
  }
  if (opts.q?.trim()) {
    const like = `%${opts.q.trim().replace(/[%_\\]/g, (c) => '\\' + c)}%`;
    where.push(`(i.name LIKE ? ESCAPE '\\' OR i.summary LIKE ? ESCAPE '\\'
                OR i.symptoms LIKE ? ESCAPE '\\' OR i.sports LIKE ? ESCAPE '\\')`);
    params.push(like, like, like, like);
  }
  const sql = `${INJURY_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
               GROUP BY i.id ORDER BY i.name COLLATE NOCASE`;
  return (getDb().prepare(sql).all(...params) as InjuryRow[]).map(toInjury).map(toSummary);
}

export function getInjury(slug: string): Injury | null {
  const row = getDb()
    .prepare(`${INJURY_SELECT} WHERE i.slug = ? GROUP BY i.id`)
    .get(slug) as InjuryRow | undefined;
  return row ? toInjury(row) : null;
}

export function createInjury(data: NewInjury, conn: DatabaseSync = getDb()): Injury {
  const slug = slugify(data.name);
  const { lastInsertRowid } = conn
    .prepare(
      `INSERT INTO injuries (slug, name, summary, symptoms, causes, red_flags, rehab, prevention, sports, image_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      slug,
      data.name.trim(),
      data.summary,
      data.symptoms,
      data.causes,
      data.redFlags,
      JSON.stringify(data.rehab),
      data.prevention,
      JSON.stringify(data.sports),
      data.imagePath ?? null,
    );
  linkBodyParts(conn, lastInsertRowid, data.bodyParts);
  return { ...data, id: Number(lastInsertRowid), slug } as Injury;
}

/** Inserts the starter injuries once, when the table is empty. */
function seedInjuries(conn: DatabaseSync) {
  // IMMEDIATE takes the write lock first, so two connections can't both see an empty table and seed twice.
  conn.exec('BEGIN IMMEDIATE');
  try {
    const { n } = conn.prepare('SELECT COUNT(*) AS n FROM injuries').get() as { n: number };
    if (n === 0) for (const injury of SEED_INJURIES) createInjury(injury, conn);
    conn.exec('COMMIT');
  } catch (e) {
    conn.exec('ROLLBACK');
    throw e;
  }
}

export class DuplicateInjuryError extends Error {}

/** Throws DuplicateInjuryError if another injury already has this name's slug. */
function assertSlugFree(conn: DatabaseSync, slug: string, exceptId?: number) {
  const row = conn.prepare('SELECT id FROM injuries WHERE slug = ?').get(slug) as { id: number } | undefined;
  if (row && row.id !== exceptId) throw new DuplicateInjuryError('An injury with that name already exists.');
}

function linkBodyParts(conn: DatabaseSync, injuryId: number | bigint, bodyParts: string[]) {
  conn.prepare('DELETE FROM injury_body_parts WHERE injury_id = ?').run(injuryId);
  const link = conn.prepare(
    `INSERT OR IGNORE INTO injury_body_parts (injury_id, body_part_id)
     SELECT ?, id FROM body_parts WHERE slug = ?`,
  );
  for (const bp of bodyParts) link.run(injuryId, bp);
}

/** Creates an injury from the admin form. Returns the saved injury. */
export function addInjury(data: NewInjury): Injury {
  const conn = getDb();
  assertSlugFree(conn, slugify(data.name));
  const { slug } = createInjury(data, conn);
  return getInjury(slug)!;
}

/** Updates an injury. The slug (URL) stays the same even if the name changes, so links keep working. */
export function updateInjury(slug: string, data: NewInjury): Injury | null {
  const conn = getDb();
  const existing = getInjury(slug);
  if (!existing) return null;
  conn.exec('BEGIN IMMEDIATE');
  try {
    conn
      .prepare(
        `UPDATE injuries SET name = ?, summary = ?, symptoms = ?, causes = ?, red_flags = ?, rehab = ?,
           prevention = ?, sports = ?, updated_at = datetime('now')
         WHERE id = ?`,
      )
      .run(
        data.name.trim(),
        data.summary,
        data.symptoms,
        data.causes,
        data.redFlags,
        JSON.stringify(data.rehab),
        data.prevention,
        JSON.stringify(data.sports),
        existing.id,
      );
    linkBodyParts(conn, existing.id, data.bodyParts);
    conn.exec('COMMIT');
  } catch (e) {
    conn.exec('ROLLBACK');
    throw e;
  }
  return getInjury(slug);
}
