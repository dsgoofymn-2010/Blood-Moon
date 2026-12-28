import "server-only";
import * as oidc from "openid-client";
import { storageConfigured } from "./storage";

const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
const secret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const origin = process.env.GOOGLE_AUTH_ORIGIN?.trim() ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : process.env.NEXT_PUBLIC_SITE_URL);

export const googleEnabled = Boolean(clientId && secret && origin && storageConfigured);
export const callbackPath = "/api/auth/google/callback";
export const flowCookie = "bloodmoon_google";

export function googleClient() {
  if (!clientId || !secret || !origin || !storageConfigured) throw new Error("Google sign-in unavailable");
  const config = new oidc.Configuration({
    issuer: "https://accounts.google.com",
    authorization_endpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    token_endpoint: "https://oauth2.googleapis.com/token",
    jwks_uri: "https://www.googleapis.com/oauth2/v3/certs",
  }, clientId, secret);
  oidc.enableNonRepudiationChecks(config);
  return { config, callback: new URL(callbackPath, origin) };
}
