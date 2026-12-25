"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { scrollToHash } from "@/lib/scroll";

// After a route change, land directly on the requested section. In-page
// links use native smooth scrolling without intercepting wheel or touch input.
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.location.hash) return;
    const frame = requestAnimationFrame(() => {
      scrollToHash(window.location.hash, { updateHistory: false, instant: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
