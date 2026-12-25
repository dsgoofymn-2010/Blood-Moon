import "server-only";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { members, getMemberByUsername } from "@/data/members";

export const WEEK = 7 * 24 * 60 * 60 * 1000;
export const SESSION = "bm_session";
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");

let connection: DatabaseSync | undefined;

export function db() {
  if (connection) return connection;
  const file = process.env.BLOODMOON_DB || path.join(process.cwd(), ".local", "bloodmoon.sqlite");
  mkdirSync(path.dirname(file), { recursive: true });
  const store = new DatabaseSync(file);
  store.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=4000;
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE NOT NULL,
      name TEXT NOT NULL, field TEXT NOT NULL, password TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, player INTEGER NOT NULL REFERENCES players, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      scope TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
      host INTEGER NOT NULL REFERENCES players, start INTEGER NOT NULL, end INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS entrants (
      room INTEGER REFERENCES rooms, player INTEGER REFERENCES players,
      PRIMARY KEY(room, player)
    );
    CREATE TABLE IF NOT EXISTS challenges (
      id INTEGER PRIMARY KEY, room INTEGER NOT NULL REFERENCES rooms,
      title TEXT NOT NULL, prompt TEXT NOT NULL, points INTEGER NOT NULL, answer TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS challenge_room ON challenges(room);
    CREATE TABLE IF NOT EXISTS solves (
      challenge INTEGER REFERENCES challenges, player INTEGER REFERENCES players, solved INTEGER NOT NULL,
      PRIMARY KEY(challenge, player)
    );
    CREATE INDEX IF NOT EXISTS player_solves ON solves(player);
  `);
  connection = store;
  return store;
}

export function one<T>(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).get(...params) as T | undefined;
}

export function all<T>(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).all(...params) as T[];
}

export function run(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).run(...params);
}

export interface Player {
  id: number;
  username: string;
  name: string;
  field: string;
}

export async function viewer() {
  const token = (await cookies()).get(SESSION)?.value;
  if (!token) return null;
  return one<Player>(`SELECT p.id, p.username, p.name, p.field FROM players p
    JOIN sessions s ON p.id=s.player WHERE s.token=? AND s.expires>?`, digest(token), Date.now()) ?? null;
}

export function directory() {
  const registered = all<Player>("SELECT id, username, name, field FROM players ORDER BY id");
  const roster = members.map(member => {
    const profile = registered.find(p => p.username === member.username);
    return profile ?? {
      id: 0, username: member.username, name: member.name ?? "", field: member.specialization ?? "",
    };
  });
  return [...roster, ...registered.filter(p => !getMemberByUsername(p.username))];
}

export function findPlayer(handle: string) {
  const member = getMemberByUsername(handle);
  return directory().find(p => p.username.toLowerCase() === (member?.username ?? handle).toLowerCase());
}

export interface Room {
  id: number;
  title: string;
  description: string;
  host: number;
  username: string;
  start: number;
  end: number;
  players: number;
  challenges: number;
}

const roomQuery = `SELECT r.*, p.username,
  (SELECT COUNT(*) FROM entrants WHERE room=r.id) AS players,
  (SELECT COUNT(*) FROM challenges WHERE room=r.id) AS challenges
  FROM rooms r JOIN players p ON r.host=p.id`;

export function roomById(id: number) {
  return one<Room>(roomQuery + " WHERE r.id=?", id);
}

export function rooms(playerId?: number) {
  const now = Date.now();
  const filter = playerId ? " WHERE r.host=? OR EXISTS(SELECT 1 FROM entrants e WHERE e.room=r.id AND e.player=?)" : "";
  return all<Room>(roomQuery + filter + `
    ORDER BY CASE WHEN r.end<=? THEN 2 WHEN r.start>? THEN 1 ELSE 0 END,
      CASE WHEN r.end>? THEN r.start ELSE -r.start END, r.id DESC`,
    ...(playerId ? [playerId, playerId] : []), now, now, now);
}

export function status(room: Room, now = Date.now()) {
  return now < room.start ? "Scheduled" : now >= room.end ? "Closed" : "Live";
}

export function roomTime(time: number) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata",
  }).format(time) + " IST";
}

export interface Score {
  username: string;
  score: number;
  total: number;
}

export function standings(room: number) {
  return all<Score>(`
    SELECT p.username, COALESCE(SUM(c.points),0) score, COUNT(c.id) total
    FROM entrants e JOIN players p ON p.id=e.player
    LEFT JOIN solves s ON s.player=e.player AND s.challenge IN (SELECT id FROM challenges WHERE room=e.room)
    LEFT JOIN challenges c ON c.id=s.challenge
    WHERE e.room=? GROUP BY p.id ORDER BY score DESC, MAX(s.solved), p.username`, room);
}
