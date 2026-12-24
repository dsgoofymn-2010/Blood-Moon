import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for does not exist on the Bl0odM0on website.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-background pb-20 pt-[calc(var(--nav-height)+2rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/2 h-[28rem] w-[28rem] -translate-y-1/2 opacity-60 sm:-right-16 sm:h-[38rem] sm:w-[38rem] [mask-image:radial-gradient(circle_at_center,black_30%,transparent_70%)]"
      >
        <div
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: "url(/textures/blood-moon-disc.webp)" }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/30"
      />
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
      />

      <div className="container-shell relative">
        <p className="eyebrow">
          <span className="text-crimson">404</span>
          <span aria-hidden="true" className="text-[#444]">
            /
          </span>
          <span>Off the path</span>
        </p>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p
              aria-hidden="true"
              className="text-stroke font-display text-[clamp(8rem,27vw,20rem)] leading-[0.74] tracking-[0.01em]"
            >
              404
            </p>
            <h1
              id="not-found-heading"
              className="mt-6 max-w-[14ch] font-display text-[clamp(3rem,7vw,6rem)] leading-[0.87] tracking-[0.008em] text-ink"
            >
              Lost in the dark<span className="text-crimson">.</span>
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-3">
            <div className="flex items-start gap-4">
              <span
                lang="ja"
                aria-hidden="true"
                className="font-jp text-3xl leading-none tracking-[0.18em] text-blood-dark"
              >
                影
              </span>
              <div className="border-l border-line pl-5">
                <p className="max-w-[26rem] text-[0.98rem] leading-[1.85] text-[#b0b0b0]">
                  This path does not exist. The page may have moved, or the address may have been
                  mistyped. Return to the homepage or head to the archive.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Link href="/" className="btn btn--primary w-full sm:w-auto">
                    <ArrowLeft size={15} strokeWidth={1.7} aria-hidden="true" />
                    Return home
                  </Link>
                  <Link href="/writeups" className="btn btn--outline w-full sm:w-auto">
                    Read writeups
                    <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
                  </Link>
                </div>
                <p className="mt-6 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-[#6f6f6f]">
                  Bl0odM0on / Error 404
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
