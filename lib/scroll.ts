import type Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getNavOffset(): number {
  if (typeof window === "undefined") return 88;
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--nav-height");
  const parsed = Number.parseFloat(raw);
  return (Number.isFinite(parsed) ? parsed : 76) + 16;
}

/**
 * Scrolls to an in-page hash target. Returns false when the link points at a
 * different page so callers can fall back to normal navigation.
 */
export function scrollToHash(href: string, options?: { updateHistory?: boolean }): boolean {
  if (typeof window === "undefined") return false;
  const [rawPath, rawHash] = href.split("#");
  if (!rawHash) return false;

  const path = rawPath || window.location.pathname;
  const current = window.location.pathname;
  const samePage =
    path === current || (path === "/" && current === "/") || path === decodeURIComponent(current);
  if (!samePage) return false;

  const id = decodeURIComponent(rawHash);
  const target = document.getElementById(id);
  if (!target) return false;

  const offset = getNavOffset();
  const lenis = window.__lenis;
  const reduced = prefersReducedMotion();

  if (lenis && !reduced) {
    lenis.scrollTo(target, { offset: -offset, duration: 1.15 });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }

  if (options?.updateHistory !== false) {
    const nextUrl = `${rawPath || ""}#${rawHash}`;
    window.history.replaceState(null, "", nextUrl);
  }
  return true;
}

export function scrollToTop(): void {
  if (typeof window === "undefined") return;
  const lenis = window.__lenis;
  const reduced = prefersReducedMotion();
  if (lenis && !reduced) {
    lenis.scrollTo(0, { duration: 1.1 });
  } else {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
}

export function lockPageScroll(locked: boolean): void {
  if (typeof document === "undefined") return;
  const lenis = window.__lenis;
  if (locked) {
    document.documentElement.classList.add("overflow-hidden");
    document.body.classList.add("overflow-hidden");
    lenis?.stop();
  } else {
    document.documentElement.classList.remove("overflow-hidden");
    document.body.classList.remove("overflow-hidden");
    lenis?.start();
  }
}
