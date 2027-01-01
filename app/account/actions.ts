"use server";

import * as oidc from "openid-client";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callbackPath, flowCookie, googleClient, googleEnabled } from "@/lib/google";
import { endAccountSession, getAccount, updateHunter } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { joinEventId } from "@/lib/events";
import { profileConflict, readCategories, readMotivation, readProfile } from "@/lib/player-profile";
import { sql } from "@/lib/storage";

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

export async function saveHunterProfile(_: string | null, form: FormData) {
  const account = await getAccount();
  if (!account) redirect("/account");
  const categories = readCategories(form);
  if (typeof categories === "string") return categories;
  const error = await updateHunter(account.id, form, categories.join(", "));
  if (!error) revalidatePath("/", "layout");
  return error;
}

export async function applyForMembership(form: FormData) {
  const account = await getAccount();
  if (!account) redirect("/account");
  const profile = readProfile(form);
  if (typeof profile === "string") return profile;
  const conflict = profileConflict(profile, (await getSite()).players);
  if (conflict) return conflict;
  const reason = readMotivation(form);
  if (typeof reason === "string") return reason;

  // A fresh request ID prevents a stale review from deciding a later application.
  const [saved] = await sql`
    INSERT INTO membership_requests (google_id, id, handle, interests, profile, motivation, submitted, status)
    VALUES (${account.id}, ${crypto.randomUUID()}, ${profile.username}, ${profile.specialization}, ${JSON.stringify(profile)}, ${reason.motivation}, ${new Date().toISOString()}, 'pending')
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
