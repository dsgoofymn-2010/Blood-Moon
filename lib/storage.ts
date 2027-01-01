import "server-only";
import postgres from "postgres";
import type { DatabaseSync } from "node:sqlite";

const url = process.env.DATABASE_URL?.trim();
export const onVercel = process.env.VERCEL === "1" || !!process.env.VERCEL_ENV;
export const storageConfigured = !!url || !onVercel;

// Keep the existing SQLite table names so previously saved local content still loads.
const schema = [
  "CREATE TABLE IF NOT EXISTS content (id INTEGER PRIMARY KEY CHECK(id = 1), revision INTEGER NOT NULL, body TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS admin_sessions (digest TEXT PRIMARY KEY, expires BIGINT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS login_limit (id INTEGER PRIMARY KEY CHECK(id = 1), attempts INTEGER NOT NULL, resets BIGINT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS accounts (google_id TEXT PRIMARY KEY, email TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS account_sessions (digest TEXT PRIMARY KEY, google_id TEXT NOT NULL REFERENCES accounts(google_id), expires BIGINT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS member_motivations (slug TEXT PRIMARY KEY, motivation TEXT NOT NULL)",
  `CREATE TABLE IF NOT EXISTS membership_requests (
    google_id TEXT PRIMARY KEY REFERENCES accounts(google_id),
    id TEXT UNIQUE NOT NULL, handle TEXT NOT NULL, interests TEXT NOT NULL,
    motivation TEXT NOT NULL, submitted TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'declined'))
  )`,
];

const usernameIndex = "CREATE UNIQUE INDEX IF NOT EXISTS accounts_username ON accounts (lower(username))";

let local: DatabaseSync | undefined;
let pool: ReturnType<typeof postgres> | undefined;
let ready: Promise<void> | undefined;

async function initialize() {
  if (url) {
    pool ??= postgres(url, {
      max: 3, prepare: false, idle_timeout: 10, connect_timeout: 8,
      ssl: onVercel ? { rejectUnauthorized: true } : undefined,
      onnotice: () => {},
    });
    await pool.begin(async tx => {
      // Serialize first-run setup across simultaneous function cold starts.
      await tx`SELECT pg_advisory_xact_lock(74120416)`;
      for (const statement of schema) await tx.unsafe(statement);
      await tx`ALTER TABLE membership_requests ADD COLUMN IF NOT EXISTS profile TEXT`;
      await tx`ALTER TABLE membership_requests ADD COLUMN IF NOT EXISTS member_slug TEXT`;
      await tx`ALTER TABLE accounts ADD COLUMN IF NOT EXISTS username TEXT`;
      await tx`ALTER TABLE accounts ADD COLUMN IF NOT EXISTS favorite_categories TEXT`;
      await tx.unsafe(usernameIndex);
    });
    return;
  }
  if (!storageConfigured) throw new Error("Missing DATABASE_URL on Vercel");
  const { DatabaseSync } = await import("node:sqlite");
  const { mkdirSync } = await import("node:fs");
  const { join } = await import("node:path");
  const directory = join(process.cwd(), ".local");
  mkdirSync(directory, { recursive: true });
  local = new DatabaseSync(join(directory, "site.sqlite"), { timeout: 5000 });
  local.exec("BEGIN IMMEDIATE");
  try {
    for (const statement of schema) local.exec(statement);
    for (const [table, column] of [
      ["membership_requests", "profile"], ["membership_requests", "member_slug"],
      ["accounts", "username"], ["accounts", "favorite_categories"],
    ]) {
      if (!local.prepare(`PRAGMA table_info(${table})`).all().some(info => info.name === column)) {
        local.exec(`ALTER TABLE ${table} ADD COLUMN ${column} TEXT`);
      }
    }
    local.exec(usernameIndex);
    local.exec("COMMIT");
  } catch (error) {
    local.exec("ROLLBACK");
    throw error;
  }
}

async function ensureReady() {
  ready ??= initialize().catch(error => {
    ready = undefined;
    throw error;
  });
  await ready;
}

export async function sql(parts: TemplateStringsArray, ...values: (string | number)[]) {
  await ensureReady();
  if (pool) return pool(parts, ...values);
  if (!local) throw new Error("Storage unavailable");
  return local.prepare(parts.join("?")).all(...values);
}

export function statement(parts: TemplateStringsArray, ...values: (string | number)[]) {
  return { parts, values };
}

// Each conditional write must return one row. Roll back the entire batch on a stale revision or decision.
export async function writeTogether(writes: ReturnType<typeof statement>[]) {
  await ensureReady();
  const conflict = new Error("Stale write");
  try {
    if (pool) {
      await pool.begin(async tx => {
        for (const { parts, values } of writes) {
          if ((await tx(parts, ...values)).length !== 1) throw conflict;
        }
      });
    } else {
      if (!local) throw new Error("Storage unavailable");
      // No awaits while the shared SQLite connection holds the transaction.
      local.exec("BEGIN IMMEDIATE");
      try {
        for (const { parts, values } of writes) {
          if (local.prepare(parts.join("?")).all(...values).length !== 1) throw conflict;
        }
        local.exec("COMMIT");
      } catch (error) {
        local.exec("ROLLBACK");
        throw error;
      }
    }
    return true;
  } catch (error) {
    if (error === conflict) return false;
    throw error;
  }
}
