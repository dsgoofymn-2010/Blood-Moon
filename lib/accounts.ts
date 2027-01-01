import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Member } from "@/data/members";
import { cache } from "react";
import { cookies } from "next/headers";
import { sql, storageConfigured } from "./storage";
import { memberCategories, usernameError } from "./player-profile";

const sessionCookie = "bloodmoon_account";
const lifetime = 30 * 24 * 60 * 60;

export interface MembershipRequest {
  id: string;
  memberSlug: string | null;
  email: string;
  handle: string;
  profile: Member | null;
  interests: string;
  motivation: string;
  submitted: string;
  status: "pending" | "approved" | "declined";
}

export interface PlayerAccount {
  id: string;
  email: string;
  username: string | null;
  status: "pending" | "declined" | null;
}

function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Resolve access on each request so an admin decision applies to existing sessions too.
export const getAccount = cache(async () => {
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !storageConfigured) return null;
  const [row] = await sql`
    SELECT a.google_id, a.email, a.username, a.favorite_categories, r.status, r.profile IS NOT NULL AS complete
    FROM account_sessions s
    JOIN accounts a ON a.google_id = s.google_id
    LEFT JOIN membership_requests r ON r.google_id = a.google_id
    WHERE s.digest = ${digest(token)} AND s.expires > ${Date.now()}
  `;
  if (!row) return null;
  return {
    id: String(row.google_id),
    email: String(row.email),
    username: row.username ? String(row.username) : null,
    favoriteCategories: memberCategories(String(row.favorite_categories ?? "")),
    isPlayer: row.status !== "approved",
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

export async function updateHunter(id: string, form: FormData, favorites?: string) {
  const username = String(form.get("username") ?? "").trim();
  const error = usernameError(username);
  if (error) return error;
  const previous = String(form.get("previous") ?? "");
  const previousFavorites = String(form.get("previousFavorites") ?? "");
  try {
    // Admin renames leave the hunter's category choices untouched.
    const [updated] = await sql`
      UPDATE accounts SET username = ${username},
        favorite_categories = COALESCE(NULLIF(${favorites ?? ""}, ''), favorite_categories)
      WHERE google_id = ${id} AND COALESCE(username, '') = ${previous}
        AND (${favorites ?? ""} = '' OR COALESCE(favorite_categories, '') = ${previousFavorites})
        AND NOT EXISTS (SELECT 1 FROM membership_requests WHERE google_id = ${id} AND status = 'approved')
      RETURNING google_id
    `;
    if (!updated) return "This account has changed. Refresh and try again.";
  } catch (error) {
    if (error instanceof Error && (("code" in error && error.code === "23505") ||
        ("errcode" in error && error.errcode === 2067))) return "That username is already taken.";
    throw error;
  }
  return "";
}

export async function listHunters() {
  if (!storageConfigured) return [];
  const rows = await sql`
    SELECT a.username, a.favorite_categories
    FROM accounts a LEFT JOIN membership_requests r ON r.google_id = a.google_id
    WHERE a.username IS NOT NULL AND a.favorite_categories IS NOT NULL
      AND (r.status IS NULL OR r.status <> 'approved')
    ORDER BY lower(a.username)
  `;
  return rows.map(row => ({
    username: String(row.username),
    categories: memberCategories(String(row.favorite_categories)),
  }));
}

export async function listPlayers(): Promise<PlayerAccount[]> {
  const rows = await sql`
    SELECT a.google_id, a.email, a.username, r.status
    FROM accounts a LEFT JOIN membership_requests r ON r.google_id = a.google_id
    WHERE r.status IS NULL OR r.status <> 'approved'
    ORDER BY lower(COALESCE(a.username, a.email)), a.google_id
  `;
  return rows.map(row => ({
    id: String(row.google_id), email: String(row.email),
    username: row.username ? String(row.username) : null, status: row.status as PlayerAccount["status"],
  }));
}

export async function listRequests(): Promise<MembershipRequest[]> {
  const rows = await sql`
    SELECT r.id, a.email, r.handle, r.profile, r.member_slug, r.interests, r.motivation, r.submitted, r.status
    FROM membership_requests r JOIN accounts a ON a.google_id = r.google_id
    ORDER BY CASE WHEN r.status = 'pending' THEN 0 ELSE 1 END, r.submitted DESC
  `;
  return rows.map(row => ({
    id: String(row.id), email: String(row.email), handle: String(row.handle),
    memberSlug: row.member_slug ? String(row.member_slug) : null,
    profile: row.profile ? JSON.parse(String(row.profile)) : null,
    interests: String(row.interests), motivation: String(row.motivation),
    submitted: String(row.submitted), status: row.status as MembershipRequest["status"],
  }));
}

export async function listMemberMotivations() {
  const rows = await sql`SELECT slug, motivation FROM member_motivations`;
  return new Map(rows.map(row => [String(row.slug), String(row.motivation)]));
}
