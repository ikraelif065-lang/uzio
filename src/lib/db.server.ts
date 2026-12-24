import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { Pool, types } from "pg";

/**
 * Sunucu veri katmanı.
 * - `DATABASE_URL` tanımlıysa yönetilen PostgreSQL'e (Supabase vb.) bağlanır.
 * - Tanımlı değilse yerel geliştirme için SQLite (node:sqlite, .data/uzio.db) kullanır.
 * Sorgular `?` yer tutucu ve `dbAll / dbGet / dbRun` ile asenkron çalışır.
 */

export function dataDir(): string {
  return process.env.UZIO_DATA_DIR ?? path.join(process.cwd(), ".data");
}

export function uploadsDir(): string {
  const dir = path.join(dataDir(), "uploads");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export type SqlParam = string | number | boolean | null | Uint8Array;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('customer','expert')),
  name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS experts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Türkiye',
  bio TEXT NOT NULL DEFAULT '',
  tc_no TEXT NOT NULL,
  school TEXT NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 1,
  verified INTEGER NOT NULL DEFAULT 0,
  tone TEXT NOT NULL DEFAULT 'navy',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS expert_documents (
  id TEXT PRIMARY KEY,
  expert_id TEXT NOT NULL REFERENCES experts(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expert_slug TEXT NOT NULL,
  service_slug TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  duration_min INTEGER NOT NULL,
  price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment','confirmed','completed','cancelled')),
  referral_code TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS purchases (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expert_slug TEXT NOT NULL,
  service_slug TEXT NOT NULL,
  package_id TEXT NOT NULL,
  package_name TEXT NOT NULL,
  total_sessions INTEGER NOT NULL,
  used_sessions INTEGER NOT NULL DEFAULT 0,
  amount INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment','paid','cancelled')),
  referral_code TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('appointment','purchase')),
  ref_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  provider TEXT NOT NULL,
  provider_ref TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','succeeded','failed')),
  created_at TEXT NOT NULL,
  paid_at TEXT
);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  appointment_id TEXT NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expert_slug TEXT NOT NULL,
  service_slug TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS favorites (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expert_slug TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, expert_slug)
);
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'system',
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  expert_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '[]',
  duration_min INTEGER NOT NULL,
  format TEXT NOT NULL DEFAULT 'Online',
  price INTEGER NOT NULL,
  includes TEXT NOT NULL DEFAULT '[]',
  packages TEXT NOT NULL DEFAULT '[]',
  popular INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS availabilities (
  expert_slug TEXT NOT NULL,
  weekday INTEGER NOT NULL,
  times TEXT NOT NULL DEFAULT '[]',
  PRIMARY KEY (expert_slug, weekday)
);
CREATE TABLE IF NOT EXISTS expert_photos (
  expert_id TEXT PRIMARY KEY REFERENCES experts(id) ON DELETE CASCADE,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  data BLOB NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS document_blobs (
  document_id TEXT PRIMARY KEY REFERENCES expert_documents(id) ON DELETE CASCADE,
  data BLOB NOT NULL
);
CREATE TABLE IF NOT EXISTS marketing_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  visitor_id TEXT,
  path TEXT,
  category TEXT,
  expert_slug TEXT,
  service_slug TEXT,
  referral_code TEXT,
  source TEXT,
  medium TEXT,
  campaign TEXT,
  content TEXT,
  verified INTEGER NOT NULL DEFAULT 0,
  amount INTEGER,
  idempotency_key TEXT UNIQUE
);
CREATE TABLE IF NOT EXISTS referral_rules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL,
  value REAL NOT NULL,
  condition TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_appointments_expert ON appointments(expert_slug, date);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_services_expert ON services(expert_slug);
`;

// ---------- PostgreSQL ----------

let pool: Pool | null = null;
let pgConfigured = false;

function isPostgresEnabled(): boolean {
  return Boolean((process.env.DATABASE_URL ?? "").trim());
}

function configurePgTypes(): void {
  if (pgConfigured) return;
  pgConfigured = true;
  types.setTypeParser(1082, (value) => value); // date → "YYYY-MM-DD"
  types.setTypeParser(1184, (value) => new Date(value).toISOString()); // timestamptz
  types.setTypeParser(1114, (value) => new Date(`${value.replace(" ", "T")}Z`).toISOString());
  types.setTypeParser(3802, (value) => value); // jsonb → ham metin (JSON.parse için)
  types.setTypeParser(114, (value) => value); // json
  types.setTypeParser(20, (value) => Number(value)); // int8 → sayı
  types.setTypeParser(1700, (value) => Number(value)); // numeric → sayı
}

function pgPlaceholders(sql: string): string {
  let out = "";
  let index = 0;
  let inQuote = false;
  for (const ch of sql) {
    if (ch === "'") {
      inQuote = !inQuote;
      out += ch;
      continue;
    }
    if (ch === "?" && !inQuote) {
      index += 1;
      out += `$${index}`;
      continue;
    }
    out += ch;
  }
  return out;
}

function getPgPool(): Pool {
  if (pool) return pool;
  configurePgTypes();
  const url = (process.env.DATABASE_URL ?? "").trim();
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url) || /[?&]sslmode=disable/.test(url);
  pool = new Pool({
    connectionString: url,
    max: 3,
    idleTimeoutMillis: 10_000,
    ssl: local ? undefined : { rejectUnauthorized: false },
  });
  pool.on("error", (error) => console.error("[db] Postgres havuzu hatası", error));
  return pool;
}

function pgParams(params: SqlParam[]): unknown[] {
  return params.map((param) => (param instanceof Uint8Array ? Buffer.from(param) : param));
}

// ---------- SQLite (yalnızca yerel geliştirme) ----------
// node:sqlite yalnızca DATABASE_URL yokken dinamik olarak yüklenir; üretimde
// (Postgres) bu modül hiç çalıştırılmaz.

let sqlite: DatabaseSync | null = null;

async function getSqlite(): Promise<DatabaseSync> {
  if (sqlite) return sqlite;
  const { DatabaseSync: SqliteDatabase } = await import("node:sqlite");
  fs.mkdirSync(dataDir(), { recursive: true });
  const instance = new SqliteDatabase(path.join(dataDir(), "uzio.db"));
  instance.exec("PRAGMA journal_mode = WAL;");
  instance.exec("PRAGMA foreign_keys = ON;");
  instance.exec(SCHEMA);
  sqlite = instance;
  return sqlite;
}

function sqliteParams(params: SqlParam[]): (string | number | null | Uint8Array)[] {
  return params.map((param) => (typeof param === "boolean" ? (param ? 1 : 0) : param));
}

// ---------- Dışa açık API ----------

export async function dbAll<T>(sql: string, ...params: SqlParam[]): Promise<T[]> {
  if (isPostgresEnabled()) {
    const result = await getPgPool().query(pgPlaceholders(sql), pgParams(params));
    return result.rows as T[];
  }
  const db = await getSqlite();
  return db.prepare(sql).all(...sqliteParams(params)) as unknown as T[];
}

export async function dbGet<T>(sql: string, ...params: SqlParam[]): Promise<T | undefined> {
  if (isPostgresEnabled()) {
    const result = await getPgPool().query(pgPlaceholders(sql), pgParams(params));
    return result.rows[0] as T | undefined;
  }
  const db = await getSqlite();
  return db.prepare(sql).get(...sqliteParams(params)) as unknown as T | undefined;
}

export async function dbRun(sql: string, ...params: SqlParam[]): Promise<void> {
  if (isPostgresEnabled()) {
    await getPgPool().query(pgPlaceholders(sql), pgParams(params));
    return;
  }
  const db = await getSqlite();
  db.prepare(sql).run(...sqliteParams(params));
}

export function nowIso(): string {
  return new Date().toISOString();
}
