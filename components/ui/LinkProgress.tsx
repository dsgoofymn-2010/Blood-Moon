"use client";

import { useLinkStatus } from "next/link";

export function LinkProgress() {
  const { pending } = useLinkStatus();
  return pending ? <span className="link-progress" aria-hidden /> : null;
}
