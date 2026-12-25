"use client";

import { useState, useTransition, type ReactNode } from "react";

interface Props {
  action: (data: FormData) => Promise<string>;
  children?: ReactNode;
  submit: string;
  className?: string;
}

export function ActionForm({ action, children, submit, className = "" }: Props) {
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();

  return (
    <form className={`action-form ${className}`} onSubmit={event => {
      event.preventDefault();
      if (pending) return;
      const data = new FormData(event.currentTarget);
      setMessage("");
      start(async () => setMessage(await action(data)));
    }} method="post">
      {children}
      {message && <p className="form-error" role="alert">{message}</p>}
      <button disabled={pending} className="btn btn--primary" type="submit">
        {pending ? "Please wait…" : submit}
      </button>
    </form>
  );
}
