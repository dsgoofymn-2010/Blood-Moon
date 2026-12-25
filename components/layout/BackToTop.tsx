"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { scrollToTop } from "@/lib/scroll";

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const top = document.getElementById("page-start");
    if (!top) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: "720px 0px 0px",
    });
    observer.observe(top);
    return () => observer.disconnect();
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollToTop}
      disabled={!visible}
      className="return-top"
    >
      <ArrowUp size={18} aria-hidden />
    </button>
  );
}
