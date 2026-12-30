"use server";

import * as oidc from "openid-client";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callbackPath, flowCookie, googleClient, googleEnabled } from "@/lib/google";
import { endAccountSession, getAccount, setPlayerUsername } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { joinEventId } from "@/lib/events";
import { profileConflict, readProfile } from "@/lib/player-profile";
import { sql } from "@/lib/storage";
import { WRITEUP_CATEGORIES } from "@/data/writeups";

export async function login(form: FormData) {
  const join = joinEventId(form.get("join"));
  if (await getAccount()) redirect(join ? "/events/" + join + "/join" : "/account");
  if (!googleEnabled) redirect("/account");
  const { config, callback } = googleClient();
  const verifier = oidc.randomPKCECodeVerifier();
  const state = oidc.randomState();
  const nonce = oidc.randomNonce();
  const mode = form.get("mode") === "member" ? "member" : "player";
  const url = oidc.buildAuthorizationUrl(config, {
    scope: "openid email", redirect_uri: callback.href, state, nonce,
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256", prompt: "select_account",
  });
  (await cookies()).set(flowCookie, [state, nonce, verifier, mode, join].join("."), {
    path: callbackPath, httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: 600,
  });
  redirect(url.href);
}

export async function logout() {
  await endAccountSession();
  redirect("/account");
}

export async function saveUsername(_: string | null, form: FormData) {
  const account = await getAccount();
  if (!account) redirect("/account");
  const error = await setPlayerUsername(account.id, form);
  if (!error) revalidatePath("/", "layout");
  return error;
}

export async function applyForMembership(form: FormData) {
  const account = await getAccount();
  if (!account) redirect("/account");
  const choices = new Set(form.getAll("interests"));
  const categories = WRITEUP_CATEGORIES.filter(category => choices.has(category));
  if (!categories.length || categories.length !== choices.size) return "Choose at least one listed CTF category.";
  const interests = categories.join(", ");
  const profile = readProfile(form, interests);
  if (typeof profile === "string") return profile;
  const conflict = profileConflict(profile, (await getSite()).players);
  if (conflict) return conflict;
  const motivation = String(form.get("motivation") ?? "").trim();
  if (!motivation || motivation.length > 1000) {
    return "Tell us why you want to join in up to 1,000 characters.";
  }

  // A fresh request ID prevents a stale review from deciding a later application.
  const [saved] = await sql`
    INSERT INTO membership_requests (google_id, id, handle, interests, profile, motivation, submitted, status)
    VALUES (${account.id}, ${crypto.randomUUID()}, ${profile.username}, ${interests}, ${JSON.stringify(profile)}, ${motivation}, ${new Date().toISOString()}, 'pending')
    ON CONFLICT(google_id) DO UPDATE SET id = excluded.id, handle = excluded.handle,
      profile = excluded.profile, interests = excluded.interests, motivation = excluded.motivation,
      submitted = excluded.submitted, status = 'pending'
    WHERE membership_requests.status = 'declined'
       OR (membership_requests.status = 'pending' AND membership_requests.profile IS NULL)
    RETURNING id
  `;
  if (!saved) return "Your request has already changed. Refresh to see its current status.";
  revalidatePath("/", "layout");
  return "";
}
