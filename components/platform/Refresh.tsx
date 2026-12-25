"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

export function Refresh() {
  const router = useRouter();
  const [pending, start] = useTransition();

  useEffect(() => {
    if (pending) return;
    const refresh = () => {
      if (document.hidden || document.activeElement?.closest("form") ||
          document.querySelector("form button:disabled, .task-editor[open]")) return;
      start(() => router.refresh());
    };
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, pending]);
  return null;
}
