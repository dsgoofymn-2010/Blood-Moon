import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { onVercel, sql, storageConfigured } from "@/lib/storage";

const cookieName = "bloodmoon_admin";
const lifetime = 8 * 60 * 60;
const password = process.env.ADMIN_PASSWORD ?? "";
const minimumPasswordLength = 17;
export const setupMessage = !storageConfigured
  ? "Connect Postgres to this Vercel project, set DATABASE_URL and ADMIN_PASSWORD, then redeploy."
  : password.length < minimumPasswordLength
    ? onVercel
      ? "Set ADMIN_PASSWORD to at least 17 characters in Vercel under Settings → Environment Variables, then redeploy."
      : "Set ADMIN_PASSWORD to at least 17 characters in .env.local and restart the server."
    : "";

function sessionDigest(token: string) {
  return createHmac("sha256", password).update(token).digest("hex");
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (setupMessage || !token) return false;
  const [session] = await sql`
    SELECT 1 FROM admin_sessions WHERE digest = ${sessionDigest(token)} AND expires > ${Date.now()}
  `;
  return !!session;
}

export async function startSession(input: string) {
  if (setupMessage) return setupMessage;
  const now = Date.now();
  const [attempt] = await sql`
    INSERT INTO login_limit (id, attempts, resets) VALUES (1, 1, ${now + 60000})
    ON CONFLICT(id) DO UPDATE SET
      attempts = CASE WHEN login_limit.resets <= ${now} THEN 1 ELSE login_limit.attempts + 1 END,
      resets = CASE WHEN login_limit.resets <= ${now} THEN excluded.resets ELSE login_limit.resets END
    WHERE login_limit.resets <= ${now} OR login_limit.attempts < 6
    RETURNING attempts
  `;
  if (!attempt) return "Too many attempts. Try again in a minute.";

  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (!timingSafeEqual(hash(input), hash(password))) {
    return "Incorrect password.";
  }

  await sql`DELETE FROM login_limit WHERE id = 1`;
  await sql`DELETE FROM admin_sessions WHERE expires <= ${now}`;
  const token = randomBytes(32).toString("base64url");
  await sql`INSERT INTO admin_sessions (digest, expires) VALUES (${sessionDigest(token)}, ${now + lifetime * 1000})`;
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
  if (token && storageConfigured) await sql`DELETE FROM admin_sessions WHERE digest = ${sessionDigest(token)}`;
  jar.set(cookieName, "", { path: "/admin", maxAge: 0 });
}
