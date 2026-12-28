"use client";

import { useActionState, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { signIn } from "./actions";

export function AdminPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, action, pending] = useActionState(signIn, "");
  return (
    <form action={action} className="mt-6">
      <label htmlFor="admin-password">Admin password</label>
      <div className="relative mt-2">
        <input
          className="w-full rounded-md border border-[#454545] bg-[#121212] py-3 pr-14 pl-3 text-white"
          id="admin-password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
        />
        <button
          className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center text-[#bbb] hover:text-white"
          type="button"
          aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="btn btn--primary primary mt-5 w-full" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"} <ArrowRight size={17} aria-hidden />
      </button>
    </form>
  );
}
