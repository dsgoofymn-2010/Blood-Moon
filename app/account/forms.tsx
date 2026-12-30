"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight } from "lucide-react";
import { WRITEUP_CATEGORIES, type WriteupCategory } from "@/data/writeups";
import { PlayerBio, PlayerIdentity, PlayerLinkFields } from "@/components/PlayerFields";
import { AdminPasswordForm } from "../admin/AdminPasswordForm";
import { applyForMembership, login, saveUsername } from "./actions";

function GoogleButton({ enabled }: { enabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button className="google-button" disabled={!enabled || pending}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.99.66-2.25 1.05-3.71 1.05a6.61 6.61 0 0 1-6.21-4.56H2.1v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.79 14.07a6.6 6.6 0 0 1 0-4.14V7.09H2.1a11 11 0 0 0 0 9.82Z" />
        <path fill="#EA4335" d="M12 5.37c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.9 6.09l3.69 2.84A6.61 6.61 0 0 1 12 5.37Z" />
      </svg>
      {pending ? "Connecting…" : "Continue with Google"}
    </button>
  );
}

const modes = ["Player", "Member", "Admin"] as const;

export function AccountLogin({ enabled, event, children }: {
  enabled: boolean;
  event?: { id: string; name: string };
  children: React.ReactNode;
}) {
  const [mode, setMode] = useState<typeof modes[number]>("Player");
  if (event) return (
    <form action={login} className="mt-6">
      <input type="hidden" name="join" value={event.id} />
      <p>Log in as a Player to join <strong>{event.name}</strong>. After sign-in, the event site will open.</p>
      <GoogleButton enabled={enabled} />
      {children}
    </form>
  );
  return (
    <>
      <fieldset className="account-modes">
        <legend className="sr-only">Log in as</legend>
        {modes.map(option => (
          <label key={option}>
            <input type="radio" name="role" value={option} checked={mode === option}
              onChange={() => setMode(option)} />
            {option}
          </label>
        ))}
      </fieldset>
      {mode === "Admin" ? (
        <AdminPasswordForm />
      ) : (
        <form action={login}>
          <input type="hidden" name="mode" value={mode.toLowerCase()} />
          <p aria-live="polite">{mode === "Member"
            ? "Use the Google account approved for your Blood Moon membership."
            : "Sign in to choose a username and explore Blood Moon. You can request membership anytime."}</p>
          <GoogleButton enabled={enabled} />
          {children}
        </form>
      )}
    </>
  );
}

export function UsernameForm({ username }: { username: string | null }) {
  const [value, setValue] = useState(username ?? "");
  const [error, save, pending] = useActionState(saveUsername, null);
  const unchanged = value.trim() === (username ?? "");
  return (
    <form action={save} className="username-form">
      <input type="hidden" name="previous" value={username ?? ""} />
      <label htmlFor="username">Player username</label>
      <div>
        <input id="username" name="username" required maxLength={32} autoComplete="nickname"
          placeholder="Choose a username" value={value} onChange={event => setValue(event.target.value)} />
        <button disabled={pending || unchanged} className="btn btn--primary">{pending ? "Saving…" : "Save"}</button>
      </div>
      {error && !unchanged && <p role="alert">{error}</p>}
      {!pending && unchanged && error === "" && <p role="status">Username saved.</p>}
    </form>
  );
}

export function MembershipForm({ username }: { username: string | null }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<WriteupCategory[]>([]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    startTransition(async () => {
      try {
        setError(await applyForMembership(data));
      } catch {
        setError("We couldn’t confirm your request. Refresh your account to check its status.");
      }
    });
  }

  return (
    <form className="membership-form" method="post" onSubmit={submit}>
      <div className="membership-columns">
        <section>
          <h3>Member profile</h3>
          <PlayerIdentity username={username ?? ""} />
          <fieldset className="ctf-categories" disabled={pending}>
            <legend>CTF categories <span>Choose one or more</span></legend>
            <div>
              {WRITEUP_CATEGORIES.map((category, index) => (
                <label key={category}>
                  <input
                    type="checkbox"
                    name="interests"
                    value={category}
                    checked={selected.includes(category)}
                    required={index === 0 && !selected.length}
                    onChange={({ target }) => setSelected(target.checked
                      ? [...selected, category]
                      : selected.filter(item => item !== category))}
                  />
                  {category}
                </label>
              ))}
            </div>
          </fieldset>
          <PlayerBio />
        </section>
        <section>
          <h3>Profile links</h3>
          <PlayerLinkFields />
        </section>
      </div>
      <label>Why do you want to join Blood Moon? (private)
        <textarea name="motivation" rows={3} maxLength={1000} required />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={pending} className="btn btn--primary">
        {pending ? "Sending…" : "Request membership"} <ArrowRight size={17} aria-hidden />
      </button>
    </form>
  );
}
