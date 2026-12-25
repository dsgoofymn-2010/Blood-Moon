import Link from "next/link";
import { redirect } from "next/navigation";
import { login, register } from "@/app/actions";
import { viewer, type Player } from "@/lib/platform";
import { ActionForm } from "./ActionForm";

export function ProfileFields({ player }: { player?: Player }) {
  return (
    <>
      <label>Display name <small>Optional</small>
        <input name="name" maxLength={60} defaultValue={player?.name} autoComplete="nickname" />
      </label>
      <label>Field <small>Optional</small>
        <input name="field" maxLength={60} defaultValue={player?.field} placeholder="e.g. Digital forensics" />
      </label>
    </>
  );
}

export async function Account({ signup, next }: { signup?: boolean; next?: string }) {
  if (await viewer()) redirect("/profile");
  const target = next && /^\/weekly(?:\/(?:new|[1-9]\d*))?$/.test(next) ? next : "";
  const suffix = target ? "?next=" + encodeURIComponent(target) : "";
  return (
    <div className="platform auth-page">
      <div className="auth-box">
        <p className="origin">Blood Moon</p>
        <h1>{signup ? "Create account" : "Log in"}</h1>
        <p className="sub">{signup ? "Your username is public. Add your name and field later in your profile." : "Log in to host or play a weekly CTF."}</p>
        <ActionForm action={signup ? register : login} submit={signup ? "Create account" : "Log in"}>
          <input type="hidden" name="next" value={target} />
          <label>Username
            <input autoComplete="username" required name="username" minLength={3} maxLength={24} autoCapitalize="none" spellCheck={false} />
          </label>
          <label>Password
            <input type="password" name="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={signup ? 12 : 1} maxLength={128} />
            {signup && <small>Use at least 12 characters.</small>}
          </label>
          {signup && (
            <details>
              <summary>Already on the team roster?</summary>
              <label>Team invitation code
                <input type="password" autoComplete="off" name="invite" maxLength={128} />
              </label>
            </details>
          )}
        </ActionForm>
        <p className="sub">
          {signup ? "Already registered? " : "New to Blood Moon? "}
          <Link href={(signup ? "/login" : "/signup") + suffix}>{signup ? "Log in" : "Create account"}</Link>
        </p>
      </div>
    </div>
  );
}
