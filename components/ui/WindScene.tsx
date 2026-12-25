"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { separateScarf } from "@/lib/scarf";
import { animateWind, type Landscape } from "@/lib/wind";

export function WindScene({ scene }: { scene: Landscape }) {
  const image = useRef<HTMLImageElement>(null);
  const backing = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const hero = scene === "summit";

  useEffect(() => {
    const source = image.current;
    const surface = canvas.current;
    if (reduced || !source || !surface) return;

    const still = backing.current;
    let texture: HTMLCanvasElement | HTMLImageElement | undefined;
    let visible = false;
    let stop: (() => void) | undefined;
    const sync = () => {
      if (visible && !document.hidden && source.naturalWidth) {
        texture ??= still ? separateScarf(source, still) : source;
        stop ??= animateWind(surface, texture, scene);
        if (still) still.hidden = !stop;
      } else {
        stop?.();
        if (still) still.hidden = true;
        stop = undefined;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(source);
    source.addEventListener("load", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      source.removeEventListener("load", sync);
      stop?.();
      if (still) still.hidden = true;
    };
  }, [reduced, scene]);

  return (
    <div className={`wind-art wind-${scene}`} aria-hidden="true">
      <Image
        ref={image}
        src={`/images/${scene}.webp`}
        alt=""
        fill
        unoptimized
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "auto"}
      />
      {hero && <canvas ref={backing} className="moon-backing" hidden />}
      <canvas ref={canvas} className="wind-overlay" hidden />
    </div>
  );
}
