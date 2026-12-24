"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type CounterFormat = "pad2" | "integer" | "decimal3" | "rank";

interface CounterProps {
  value: number;
  format: CounterFormat;
  className?: string;
  duration?: number;
}

function formatValue(value: number, format: CounterFormat): string {
  if (format === "pad2") return String(Math.round(value)).padStart(2, "0");
  if (format === "rank") return `#${Math.round(value)}`;
  if (format === "decimal3") {
    return value.toLocaleString("en-IN", {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    });
  }
  return Math.round(value).toLocaleString("en-IN");
}

export function Counter({ value, format, className, duration = 1.6 }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      element.textContent = formatValue(value, format);
      return;
    }

    const state = { current: 0 };
    const context = gsap.context(() => {
      gsap.to(state, {
        current: value,
        duration,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 90%",
          once: true,
        },
        onStart: () => {
          element.textContent = formatValue(0, format);
        },
        onUpdate: () => {
          element.textContent = formatValue(state.current, format);
        },
        onComplete: () => {
          element.textContent = formatValue(value, format);
        },
      });
    }, element);

    return () => {
      context.revert();
      element.textContent = formatValue(value, format);
    };
  }, [duration, format, value]);

  return (
    <span ref={ref} className={className} aria-label={formatValue(value, format)}>
      {formatValue(value, format)}
    </span>
  );
}
