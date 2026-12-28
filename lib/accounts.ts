import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Member } from "@/data/members";
import { cache } from "react";
import { cookies } from "next/headers";
import { sql, storageConfigured } from "./storage";

const sessionCookie = "bloodmoon_account";
const lifetime = 30 * 24 * 60 * 60;

export interface MembershipRequest {
  id: string;
  email: string;
  handle: string;
  profile: Member | null;
  interests: string;
  motivation: string;
  submitted: string;
  status: "pending" | "approved" | "declined";
}

function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Resolve access on each request so an admin decision applies to existing sessions too.
export const getAccount = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !storageConfigured) return null;
  const [row] = await sql`
    SELECT a.google_id, a.email, r.status, r.profile IS NOT NULL AS complete FROM account_sessions s
    JOIN accounts a ON a.google_id = s.google_id
    LEFT JOIN membership_requests r ON r.google_id = a.google_id
    WHERE s.digest = ${digest(token)} AND s.expires > ${Date.now()}
  `;
  if (!row) return null;
  return {
    id: String(row.google_id),
    email: String(row.email),
    status: row.status as MembershipRequest["status"] | null,
    needsProfile: row.status === "pending" && !row.complete,
  };
});

export async function startAccountSession(id: string, email: string, membersOnly: boolean) {
  if (membersOnly) {
    const [member] = await sql`
      SELECT 1 FROM membership_requests WHERE google_id = ${id} AND status = 'approved'
    `;
    if (!member) return false;
  }
  await sql`
    INSERT INTO accounts (google_id, email) VALUES (${id}, ${email})
    ON CONFLICT(google_id) DO UPDATE SET email = excluded.email
  `;
  const now = Date.now();
  const token = randomBytes(32).toString("base64url");
  await sql`DELETE FROM account_sessions WHERE expires <= ${now}`;
  await sql`INSERT INTO account_sessions (digest, google_id, expires)
    VALUES (${digest(token)}, ${id}, ${now + lifetime * 1000})`;
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: lifetime,
    secure: process.env.NODE_ENV === "production",
  });
  return true;
}

export async function endAccountSession() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token && storageConfigured) await sql`DELETE FROM account_sessions WHERE digest = ${digest(token)}`;
  jar.delete(sessionCookie);
}

export async function listRequests(): Promise<MembershipRequest[]> {
  const rows = await sql`
    SELECT r.id, a.email, r.handle, r.profile, r.interests, r.motivation, r.submitted, r.status
    FROM membership_requests r JOIN accounts a ON a.google_id = r.google_id
    ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.submitted DESC
  `;
  return rows.map(row => ({
    id: String(row.id), email: String(row.email), handle: String(row.handle),
    profile: row.profile ? JSON.parse(String(row.profile)) : null,
    interests: String(row.interests), motivation: String(row.motivation),
    submitted: String(row.submitted), status: row.status as MembershipRequest["status"],
  }));
}
