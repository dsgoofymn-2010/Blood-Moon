"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollToHash } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

/**
 * Lenis drives smooth scrolling on desktop pointers and is ticked by GSAP so
 * ScrollTrigger stays perfectly in sync. Touch devices keep native momentum
 * scrolling, and reduced-motion users get plain browser scrolling.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reduced || !finePointer) return;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.25,
      smoothWheel: true,
      syncTouch: false,
    });
    window.__lenis = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});
    const refreshTimer = window.setTimeout(refresh, 400);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener("load", refresh);
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const hash = window.location.hash;
      if (hash) {
        scrollToHash(`/${hash}`, { updateHistory: false });
      } else {
        window.__lenis?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
      }
      ScrollTrigger.refresh();
    }, pathname === "/" ? 60 : 180);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(refreshTimer);
    };
  }, [pathname]);

  return null;
}
