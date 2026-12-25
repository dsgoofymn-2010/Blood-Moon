function moveTo(top: number, instant = false) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: instant || reduced ? "instant" : "smooth" });
}

export function scrollToHash(href: string, options?: { updateHistory?: boolean; instant?: boolean }): boolean {
  if (typeof window === "undefined") return false;
  const url = new URL(href, window.location.href);
  if (!url.hash || url.pathname !== window.location.pathname || url.origin !== window.location.origin) return false;

  let id: string;
  try {
    id = decodeURIComponent(url.hash.slice(1));
  } catch {
    return false;
  }
  const target = document.getElementById(id);
  if (!target) return false;
  const header = document.querySelector(".nav-shell")?.getBoundingClientRect().height ?? 0;
  moveTo(target.getBoundingClientRect().top + window.scrollY - header, options?.instant);

  if (options?.updateHistory !== false) {
    window.history.replaceState(window.history.state, "", url.hash);
  }
  return true;
}

export function scrollToTop() {
  moveTo(0);
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }
}

export function lockPageScroll(locked: boolean) {
  document.documentElement.classList.toggle("overflow-hidden", locked);
  document.body.classList.toggle("overflow-hidden", locked);
}
