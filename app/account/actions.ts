"use server";

import * as oidc from "openid-client";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { callbackPath, flowCookie, googleClient, googleEnabled } from "@/lib/google";
import { endAccountSession, getAccount } from "@/lib/accounts";
import { sql } from "@/lib/storage";

export async function login(form: FormData) {
  if (!googleEnabled || await getAccount()) redirect("/account");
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
  (await cookies()).set(flowCookie, [state, nonce, verifier, mode].join("."), {
    path: callbackPath, httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", maxAge: 600,
  });
  redirect(url.href);
}

export async function logout() {
  await endAccountSession();
  redirect("/account");
}

export async function applyForMembership(_: string, form: FormData) {
  const account = await getAccount();
  if (!account) redirect("/account");
  const handle = String(form.get("handle") ?? "").trim();
  const interests = String(form.get("interests") ?? "").trim();
  const motivation = String(form.get("motivation") ?? "").trim();
  if (!handle || handle.length > 40 || !interests || interests.length > 160 ||
      !motivation || motivation.length > 1000) return "Complete all three fields within the character limits.";

  // A fresh request ID prevents a stale review from deciding a later application.
  await sql`
    INSERT INTO membership_requests (google_id, id, handle, interests, motivation, submitted, status)
    VALUES (${account.id}, ${crypto.randomUUID()}, ${handle}, ${interests}, ${motivation}, ${new Date().toISOString()}, 'pending')
    ON CONFLICT(google_id) DO UPDATE SET id = excluded.id, handle = excluded.handle,
      interests = excluded.interests, motivation = excluded.motivation,
      submitted = excluded.submitted, status = 'pending'
    WHERE membership_requests.status = 'declined'
  `;
  revalidatePath("/admin");
  revalidatePath("/account");
  return "";
}
