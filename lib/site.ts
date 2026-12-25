import "server-only";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { members, type Member } from "@/data/members";
import { competitions, competitionMeta, type Competition } from "@/data/competitions";
import { team } from "@/data/team";

export interface Participation {
  name: string;
  startsAt?: string;
  players: string[];
  // Missing scores are pending. A recorded zero is a valid contribution.
  points?: Record<string, number>;
}

export interface SiteContent {
  players: Member[];
  results: Competition[];
  // CTFtime event URL links a planned competition to its eventual result.
  participation: Record<string, Participation>;
  updated: string;
  tagline: string;
  about: string;
  revision: number;
}

const directory = join(process.cwd(), ".local");
const filename = join(directory, "site.sqlite");
let database: DatabaseSync | undefined;

export function siteDatabase() {
  if (!database) {
    mkdirSync(directory, { recursive: true });
    const db = new DatabaseSync(filename, { timeout: 5000 });
    db.exec(`
      CREATE TABLE IF NOT EXISTS content (
        id INTEGER PRIMARY KEY CHECK(id = 1), revision INTEGER NOT NULL, body TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS admin_sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS failed_logins (time INTEGER NOT NULL);
    `);
    database = db;
  }
  return database;
}

export function getSite(): SiteContent {
  const row = existsSync(filename) && siteDatabase().prepare("SELECT body FROM content WHERE id = 1").get();
  if (row) return { participation: {}, ...JSON.parse(String(row.body)) };
  return {
    players: [...members],
    results: [...competitions],
    participation: {},
    updated: competitionMeta.updated,
    tagline: team.tagline,
    about: "We’re Bl0odM0on, a Capture the Flag team from India. Also known as Cyber Moon, we trade ideas and test each other’s theories until someone finds the flag.",
    revision: 0,
  };
}

export function saveSite(site: SiteContent) {
  // Compare and publish in one statement so a stale editor cannot replace newer changes.
  const next = { ...site, revision: site.revision + 1 };
  const result = siteDatabase().prepare(`
    INSERT INTO content (id, revision, body) VALUES (1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET revision = excluded.revision, body = excluded.body
    WHERE content.revision = ?
  `).run(next.revision, JSON.stringify(next), site.revision);
  return result.changes === 1;
}
