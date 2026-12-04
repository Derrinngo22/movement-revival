/**
 * Server-only SQLite access (runs in API routes, never in the app bundle).
 * Uses Node's built-in `node:sqlite`, so there are no native modules to compile on the VM.
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

import { BODY_PARTS } from '@/data/body-parts';
import type { BodyPart } from '@/lib/types';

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
`;

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;
  const file = resolve(process.env.DB_PATH ?? 'data/movement-revival.db');
  mkdirSync(dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(SCHEMA);
  seedBodyParts(db);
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
