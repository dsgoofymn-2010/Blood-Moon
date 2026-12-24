"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ChevronDown, ListTree } from "lucide-react";
import type { Heading } from "@/data/writeups";
import { scrollToHash } from "@/lib/scroll";

interface TableOfContentsProps {
  headings: Heading[];
  mode: "desktop" | "mobile";
}

export function TableOfContents({ headings, mode }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (headings.length === 0) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const offset = 150;
      let current = headings[0]?.id ?? "";
      for (const heading of headings) {
        const element = document.getElementById(heading.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= offset) {
          current = heading.id;
        }
      }
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = headings[headings.length - 1]?.id ?? current;
      }
      setActiveId((previous) => (previous === current ? previous : current));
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
  }, [headings]);

  if (headings.length === 0) return null;

  function handleClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    scrollToHash(`#${id}`);
    if (mode === "mobile") {
      detailsRef.current?.removeAttribute("open");
    }
  }

  const list = (
    <ol className="space-y-0.5">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            className="toc-link"
            data-active={activeId === heading.id}
            data-level={heading.level}
            aria-current={activeId === heading.id ? "location" : undefined}
            onClick={(event) => handleClick(event, heading.id)}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );

  if (mode === "mobile") {
    return (
      <details
        ref={detailsRef}
        className="group border border-line bg-[#070707] xl:hidden"
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2.5 font-mono text-[0.65rem] font-medium uppercase tracking-[0.16em] text-[#d2d2d2]">
            <ListTree size={15} strokeWidth={1.6} className="text-crimson" aria-hidden="true" />
            On this page
          </span>
          <span className="flex items-center gap-3">
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#777]">
              {String(headings.length).padStart(2, "0")} sections
            </span>
            <ChevronDown
              size={15}
              strokeWidth={1.6}
              className="text-[#9a9a9a] transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
          </span>
        </summary>
        <nav aria-label="Table of contents" className="border-t border-line px-4 py-4">
          {list}
        </nav>
      </details>
    );
  }

  return (
    <div className="sticky top-[calc(var(--nav-height)+2.25rem)]">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
        <p className="mono-label text-[#c9a3a3]">On this page</p>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-[#6f6f6f]">
          {String(headings.length).padStart(2, "0")}
        </span>
      </div>
      <nav aria-label="Table of contents" className="mt-4">
        {list}
      </nav>
    </div>
  );
}
