import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { siteDatabase } from "@/lib/site";

const cookieName = "bloodmoon_admin";
const lifetime = 8 * 60 * 60;
const password = process.env.ADMIN_PASSWORD ?? "";
export const minimumPasswordLength = process.env.NODE_ENV === "development" ? 17 : 20;
export const adminEnabled = password.length >= minimumPasswordLength;

function sessionDigest(token: string) {
  return createHmac("sha256", password).update(token).digest("hex");
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!adminEnabled || !token) return false;
  return !!siteDatabase().prepare(
    "SELECT 1 FROM admin_sessions WHERE digest = ? AND expires > ?",
  ).get(sessionDigest(token), Date.now());
}

export async function startSession(input: string) {
  if (!adminEnabled) return "Set ADMIN_PASSWORD in .env.local to enable sign-in.";
  const db = siteDatabase();
  const now = Date.now();
  db.prepare("DELETE FROM failed_logins WHERE time < ?").run(now - 60000);
  const failures = db.prepare("SELECT COUNT(*) AS count FROM failed_logins").get();
  if (Number(failures?.count) >= 6) return "Too many attempts. Try again in a minute.";

  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(hash(input), hash(password))) {
    db.prepare("INSERT INTO failed_logins VALUES (?)").run(now);
    return "Incorrect password.";
  }

  db.exec("DELETE FROM failed_logins");
  db.prepare("DELETE FROM admin_sessions WHERE expires <= ?").run(now);
  const token = randomBytes(32).toString("base64url");
  db.prepare("INSERT INTO admin_sessions VALUES (?, ?)").run(sessionDigest(token), now + lifetime * 1000);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: lifetime,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) siteDatabase().prepare("DELETE FROM admin_sessions WHERE digest = ?").run(sessionDigest(token));
  jar.set(cookieName, "", { path: "/admin", maxAge: 0 });
}
