"use client";

import type { ReactNode } from "react";

export function PlayerDisclosure({ children }: { children: ReactNode }) {
  return (
    <details
      name="team-player"
      onToggle={event => {
        const row = event.currentTarget;
        if (!row.open) return;
        const { top, bottom } = row.getBoundingClientRect();
        const header = document.querySelector(".nav-shell")?.getBoundingClientRect().bottom ?? 0;
        if (top < header || bottom > window.innerHeight) {
          row.scrollIntoView({ block: "start" });
        }
      }}
    >
      {children}
    </details>
  );
}
