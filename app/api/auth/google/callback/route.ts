import * as oidc from "openid-client";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { startAccountSession } from "@/lib/accounts";
import { callbackPath, flowCookie, googleClient, googleEnabled } from "@/lib/google";

export async function GET(request: Request) {
  const jar = await cookies();
  const [state, nonce, verifier, mode] = jar.get(flowCookie)?.value.split(".") ?? [];
  jar.set(flowCookie, "", { path: callbackPath, maxAge: 0 });
  if (!googleEnabled || !state || !nonce || !verifier || !mode) redirect("/account?error=login");

  let signedIn: boolean;
  try {
    const { config, callback } = googleClient();
    callback.search = new URL(request.url).search;
    const tokens = await oidc.authorizationCodeGrant(config, callback, {
      expectedState: state, expectedNonce: nonce, pkceCodeVerifier: verifier, idTokenExpected: true,
    });
    const claims = tokens.claims();
    if (!claims?.sub || typeof claims.email !== "string" || claims.email_verified !== true) {
      throw new Error("Google account requires a verified email");
    }
    signedIn = await startAccountSession(claims.sub, claims.email, mode === "member");
  } catch {
    redirect("/account?error=login");
  }
  if (!signedIn) redirect("/account?error=member");
  redirect(mode === "member" ? "/account" : "/");
}
