"use client";

import { useEffect, useRef } from "react";

interface Ember {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  sway: number;
  alpha: number;
}

/**
 * Lightweight canvas embers that drift up from the valley. Only the hero uses
 * this canvas; everything else on the page relies on CSS and GSAP/Motion.
 */
export function HeroEmbers() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const surface = canvas;
    const ctx = context;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = performance.now();
    let embers: Ember[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    function createEmber(randomY = true): Ember {
      const desktop = width >= 768;
      const minX = desktop ? 0.5 : 0.06;
      return {
        x: minX + Math.random() * (0.98 - minX),
        y: randomY ? 0.55 + Math.random() * 0.5 : 1.04,
        radius: 0.7 + Math.random() * 1.8,
        speed: 0.014 + Math.random() * 0.032,
        drift: (Math.random() - 0.5) * 0.018,
        phase: Math.random() * Math.PI * 2,
        sway: 0.006 + Math.random() * 0.012,
        alpha: 0.25 + Math.random() * 0.62,
      };
    }

    function resize() {
      const rect = surface.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(56, Math.max(20, width / 26)));
      embers = Array.from({ length: count }, () => createEmber(true));
    }

    function draw(time: number) {
      const delta = Math.min(48, time - lastTime) / 1000;
      lastTime = time;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      const seconds = time / 1000;
      for (const ember of embers) {
        ember.y -= ember.speed * delta;
        ember.x += (ember.drift + Math.sin(seconds * 0.7 + ember.phase) * ember.sway) * delta;
        if (ember.y < 0.28 || ember.x < 0.02 || ember.x > 1.02) {
          Object.assign(ember, createEmber(false));
          if (width >= 768) {
            ember.x = 0.5 + Math.random() * 0.48;
          }
        }

        const px = ember.x * width;
        const py = ember.y * height;
        const fade = Math.min(1, (ember.y - 0.28) / 0.16) * Math.min(1, (1.06 - ember.y) / 0.12);
        const flicker = 0.72 + Math.sin(seconds * 3.1 + ember.phase) * 0.28;
        const alpha = Math.max(0, ember.alpha * fade * flicker);
        if (alpha <= 0.01) continue;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 58, 38, ${alpha})`;
        ctx.shadowColor = "rgba(255, 28, 20, 0.9)";
        ctx.shadowBlur = ember.radius * 7;
        ctx.arc(px, py, ember.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "source-over";
      frame = window.requestAnimationFrame(draw);
    }

    resize();
    frame = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    function onVisibility() {
      if (document.hidden) {
        window.cancelAnimationFrame(frame);
      } else {
        lastTime = performance.now();
        frame = window.requestAnimationFrame(draw);
      }
    }
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-embers" aria-hidden="true" />;
}
