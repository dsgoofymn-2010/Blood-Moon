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
  `CREATE TABLE IF NOT EXISTS membership_requests (
    google_id TEXT PRIMARY KEY REFERENCES accounts(google_id),
    id TEXT UNIQUE NOT NULL, handle TEXT NOT NULL, interests TEXT NOT NULL,
    motivation TEXT NOT NULL, submitted TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'declined'))
  )`,
];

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
  for (const statement of schema) local.exec(statement);
}

// Both drivers bind values separately from the SQL text.
export async function sql(parts: TemplateStringsArray, ...values: (string | number)[]) {
  ready ??= initialize().catch(error => {
    ready = undefined;
    throw error;
  });
  await ready;
  if (pool) return pool(parts, ...values);
  if (!local) throw new Error("Storage unavailable");
  return local.prepare(parts.join("?")).all(...values);
}
