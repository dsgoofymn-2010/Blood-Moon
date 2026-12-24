"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { scrollToTop } from "@/lib/scroll";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setVisible(window.scrollY > 720);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.button
          type="button"
          aria-label="Back to top"
          onClick={scrollToTop}
          initial={{ opacity: 0, y: 14, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.9 }}
          transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
          className="group fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center border border-[#3a1717] bg-black/90 text-ink backdrop-blur-sm transition-colors duration-200 hover:border-crimson hover:bg-blood sm:bottom-7 sm:right-7 sm:h-13 sm:w-13"
        >
          <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-crimson transition-transform duration-300 group-hover:scale-x-100" />
          <ArrowUp size={18} strokeWidth={1.6} aria-hidden="true" />
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}
