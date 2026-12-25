"use server";

import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getMemberByUsername } from "@/data/members";
import { db, digest, one, roomById, run, SESSION, status, viewer, WEEK } from "@/lib/platform";

const value = (data: FormData, key: string) => String(data.get(key) ?? "").trim();

function derive(secret: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(secret, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 192 * 1024 * 1024 },
      (error, key) => error ? reject(error) : resolve(key));
  });
}

async function encode(secret: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + "." + (await derive(secret, salt)).toString("hex");
}

async function matches(input: string, stored: string) {
  const [salt, encoded] = stored.split(".");
  const key = await derive(input, salt);
  return timingSafeEqual(key, Buffer.from(encoded, "hex"));
}

function limited(scope: string) {
  const now = Date.now();
  run("DELETE FROM attempts WHERE expires<=?", now);
  const attempt = one<{ count: number }>(`INSERT INTO attempts VALUES (?,1,?)
    ON CONFLICT(scope) DO UPDATE SET count=count+1 RETURNING count`, scope, now + 60000);
  return !attempt || attempt.count > 8;
}

async function signIn(player: number) {
  const jar = await cookies();
  const token = randomBytes(32).toString("hex");
  run("DELETE FROM sessions WHERE expires<=? OR token=?", Date.now(), digest(jar.get(SESSION)?.value ?? ""));
  run("INSERT INTO sessions VALUES (?,?,?)", digest(token), player, Date.now() + WEEK);
  jar.set(SESSION, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge: WEEK / 1000,
  });
}

function destination(data: FormData) {
  const path = value(data, "next");
  return /^\/weekly(?:\/(?:new|[1-9]\d*))?$/.test(path) ? path : "/profile";
}

export async function register(data: FormData) {
  const handle = value(data, "username");
  const password = String(data.get("password") ?? "");
  if (!/^(?=.*[a-z0-9])[a-z0-9_.-]{3,24}$/i.test(handle)) {
    return "Use 3–24 letters, numbers, dots, underscores or hyphens, including a letter or number.";
  }
  if (password.length < 12 || password.length > 128) return "Choose a password of 12–128 characters.";
  const member = getMemberByUsername(handle);
  const username = member?.username ?? handle;
  if (limited("signup:" + username.toLowerCase())) return "Please wait a minute before trying again.";
  if (member) {
    const code = process.env["BM_INVITE_" + member.slug.toUpperCase().replaceAll("-", "_")];
    if (!code || !timingSafeEqual(Buffer.from(digest(value(data, "invite"))), Buffer.from(digest(code)))) {
      return "This team username is reserved. Enter your team invitation code or choose another username.";
    }
  }
  const name = value(data, "name") || member?.name || "";
  const field = value(data, "field") || member?.specialization || "";
  if (name.length > 60 || field.length > 60) return "Keep each profile field under 61 characters.";
  const passwordHash = await encode(password);
  const result = run("INSERT OR IGNORE INTO players(username,name,field,password) VALUES (?,?,?,?)",
    username, name, field, passwordHash);
  if (!result.changes) return "That username is already registered. Log in or choose another username.";
  await signIn(Number(result.lastInsertRowid));
  redirect(destination(data));
}

export async function login(data: FormData) {
  const username = value(data, "username");
  const password = String(data.get("password") ?? "");
  const invalid = "Check your username and password.";
  if (!username || username.length > 24 || !password || password.length > 128) return invalid;
  const scope = "login:" + username.toLowerCase();
  if (limited(scope)) return "Please wait a minute before trying again.";
  const player = one<{ id: number; password: string }>("SELECT id,password FROM players WHERE username=?", username);
  const valid = await matches(password, player?.password ?? "unused." + "0".repeat(128));
  if (!player || !valid) return invalid;
  run("DELETE FROM attempts WHERE scope=?", scope);
  await signIn(player.id);
  redirect(destination(data));
}

export async function logout() {
  const jar = await cookies();
  run("DELETE FROM sessions WHERE token=?", digest(jar.get(SESSION)?.value ?? ""));
  jar.delete(SESSION);
  redirect("/");
}

async function requirePlayer() {
  const player = await viewer();
  if (!player) redirect("/login");
  return player;
}

export async function updateProfile(data: FormData) {
  const player = await requirePlayer();
  const name = value(data, "name");
  const field = value(data, "field");
  if (name.length > 60 || field.length > 60) return "Keep each field under 61 characters.";
  run("UPDATE players SET name=?, field=? WHERE id=?", name, field, player.id);
  revalidatePath("/", "layout");
  redirect("/profile?saved=1");
}

function challengeData(data: FormData) {
  const title = value(data, "challenge");
  const prompt = value(data, "prompt");
  const answer = value(data, "flag");
  const points = Number(value(data, "points"));
  if (!title || title.length > 80 || !prompt || prompt.length > 3000 || !answer || answer.length > 256 ||
      !Number.isInteger(points) || points < 1 || points > 1000) return null;
  return { title, prompt, answer, points };
}

const insertChallenge = "INSERT INTO challenges(room,title,prompt,points,answer) VALUES(?,?,?,?,?)";
const invalidTask = "Include a challenge title, prompt, flag and 1–1,000 points.";

export async function createRoom(data: FormData) {
  const host = await requirePlayer();
  const title = value(data, "title");
  const description = value(data, "description");
  const date = value(data, "start");
  const start = date ? Date.parse(date + ":00+05:30") : Date.now();
  if (!title || title.length > 80 || description.length > 500) return "Check the room name and description.";
  if (!Number.isFinite(start) || start < Date.now() - 60000) return "Choose a future start time or leave it blank to start now.";
  const task = challengeData(data);
  if (!task) return invalidTask;
  if (limited("host:" + host.id)) return "Please wait a minute before creating another room.";
  const answer = await encode(task.answer);
  const store = db();
  store.exec("BEGIN IMMEDIATE");
  let id;
  try {
    id = run("INSERT INTO rooms(title,description,host,start,end) VALUES (?,?,?,?,?)",
      title, description, host.id, start, start + WEEK).lastInsertRowid;
    run(insertChallenge, id, task.title, task.prompt, task.points, answer);
    store.exec("COMMIT");
  } catch (error) {
    store.exec("ROLLBACK");
    throw error;
  }
  revalidatePath("/weekly");
  redirect("/weekly/" + id);
}

export async function addChallenge(id: number, data: FormData) {
  const player = await requirePlayer();
  const task = challengeData(data);
  if (!task) return invalidTask;
  const room = roomById(id);
  if (!room || room.host !== player.id || status(room) === "Closed") return "You cannot add challenges here.";
  const answer = await encode(task.answer);
  if (Date.now() >= room.end) return "The room has closed.";
  run(insertChallenge, id, task.title, task.prompt, task.points, answer);
  revalidatePath("/weekly", "layout");
  redirect("/weekly/" + id);
}

export async function joinRoom(id: number) {
  const player = await requirePlayer();
  const room = roomById(id);
  if (!room || room.host === player.id || status(room) === "Closed") return "This room is unavailable.";
  run("INSERT OR IGNORE INTO entrants VALUES (?,?)", id, player.id);
  revalidatePath("/weekly", "layout");
  redirect("/weekly/" + id);
}

export async function submitFlag(id: number, data: FormData) {
  const player = await requirePlayer();
  const flag = value(data, "flag");
  if (!flag || flag.length > 256) return "Enter a flag.";
  const task = one<{ room: number; answer: string; end: number }>(`
    SELECT c.room,c.answer,r.end FROM challenges c
    JOIN rooms r ON r.id=c.room JOIN entrants e ON e.room=r.id
    WHERE c.id=? AND e.player=? AND r.start<=? AND r.end>?`, id, player.id, Date.now(), Date.now());
  if (!task) return "Join a live room to submit a flag.";
  if (limited("flags:" + player.id)) return "Please wait a minute before submitting again.";
  if (!await matches(flag, task.answer)) return "That flag doesn't match. Try again.";
  if (Date.now() >= task.end) return "This room has closed.";
  run("INSERT OR IGNORE INTO solves VALUES (?,?,?)", id, player.id, Date.now());
  revalidatePath("/weekly/" + task.room);
  redirect("/weekly/" + task.room + "#task-" + id);
}
