"use client";

import { useEffect, useRef } from "react";

/** Thin crimson bar along the top edge that tracks progress through the article. */
export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const article = document.getElementById("writeup-article");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const viewport = window.innerHeight;
      const scrollable = rect.height - viewport;

      let progress: number;
      if (scrollable <= 0) {
        progress = rect.top <= 80 && rect.bottom <= viewport ? 1 : 0;
      } else {
        progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      }
      bar.style.transform = `scaleX(${progress})`;
    };

    const request = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);

    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="progress-track" aria-hidden="true">
      <div ref={barRef} className="progress-track__bar" />
    </div>
  );
}
