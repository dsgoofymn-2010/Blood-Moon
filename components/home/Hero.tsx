"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroEmbers } from "@/components/home/HeroEmbers";
import { SmartLink } from "@/components/ui/SmartLink";
import { team } from "@/data/team";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const parallax = parallaxRef.current;
    if (!section || !parallax) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      gsap.set(section.querySelectorAll(".hero-anim"), { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    let timeline: gsap.core.Timeline | null = null;

    const ctx = gsap.context(() => {
      const eyebrow = section.querySelector(".hero-anim--eyebrow");
      const title = section.querySelector(".hero-anim--title");
      const tagline = section.querySelector(".hero-anim--tagline");
      const description = section.querySelector(".hero-anim--description");
      const actions = section.querySelector(".hero-anim--actions");
      const meta = section.querySelector(".hero-anim--meta");

      gsap.set([eyebrow, title, tagline, description, actions, meta], { opacity: 0, y: 30 });
      gsap.set(title, { y: 46 });

      gsap.to(parallax, {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      timeline = gsap.timeline({ defaults: { ease: "expo.out" } });
      timeline
        .to(eyebrow, { opacity: 1, y: 0, duration: 0.7 }, 0.02)
        .to(title, { opacity: 1, y: 0, duration: 1.15 }, 0.08)
        .to(tagline, { opacity: 1, y: 0, duration: 0.85 }, 0.3)
        .to(description, { opacity: 1, y: 0, duration: 0.85 }, 0.4)
        .to(actions, { opacity: 1, y: 0, duration: 0.85 }, 0.5)
        .to(meta, { opacity: 1, y: 0, duration: 0.85 }, 0.64);
    }, section);

    return () => {
      if (timeline) timeline.kill();
      ctx.revert();
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="hero" aria-labelledby="hero-heading">
      <div className="hero-art" aria-hidden="true">
        <div ref={parallaxRef} className="hero-art__parallax">
          <div className="hero-art__breathe">
            <picture className="absolute inset-0 block">
              <source media="(max-width: 767px)" srcSet="/images/hero-blood-moon-mobile.webp" />
              <Image
                src="/images/hero-blood-moon.webp"
                alt=""
                fill
                priority
                fetchPriority="high"
                sizes="100vw"
                className="object-cover object-[68%_center] md:object-[68%_center]"
              />
            </picture>
          </div>
        </div>
        <div className="hero-art__webkit hidden" />
        <HeroEmbers />
        <div className="hero-art__shade" />
        <div className="hero-scan" />
      </div>

      <div className="container-shell relative z-10 flex min-h-[100svh] flex-col justify-between pb-7 pt-[calc(var(--nav-height)+2.6rem)] sm:pb-9 md:pb-10">
        <div className="flex flex-1 flex-col justify-center max-lg:justify-start max-lg:pt-[7svh]">
          <div className="max-w-[60rem]">
            <p className="hero-anim hero-anim--eyebrow eyebrow">{team.establishedLabel}</p>

            <h1 id="hero-heading" className="hero-anim hero-anim--title hero-title mt-4 sm:mt-5">
              {team.name}
            </h1>

            <div className="mt-5 grid gap-4 sm:mt-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-10">
              <p className="hero-anim hero-anim--tagline max-w-[22ch] font-sans text-[1.45rem] font-medium leading-[1.18] tracking-[-0.025em] text-ink sm:text-2xl lg:text-[1.8rem]">
                &ldquo;{team.tagline}&rdquo;
              </p>
              <p className="hero-anim hero-anim--description max-w-[30rem] text-[0.95rem] leading-[1.7] text-[#b9b9b9] sm:text-base">
                {team.description}
              </p>
            </div>

            <div className="hero-anim hero-anim--actions mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
              <SmartLink href="/#about" className="btn btn--primary">
                Explore the Team
                <ArrowDownRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </SmartLink>
              <SmartLink href="/writeups" className="btn btn--outline">
                Read Writeups
                <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </SmartLink>
            </div>
          </div>
        </div>

        <div className="hero-anim hero-anim--meta mt-10 flex items-end justify-between gap-4 md:mt-6">
          <SmartLink
            href="/#about"
            className="group inline-flex min-h-11 items-center gap-3"
            aria-label="Scroll to the About section"
          >
            <span className="hero-scroll-line" aria-hidden="true" />
            <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] text-smoke transition-colors duration-200 group-hover:text-ink">
              Scroll
            </span>
          </SmartLink>

          <div className="flex items-end gap-4 sm:gap-6">
            <span
              className="hidden font-jp text-sm tracking-[0.32em] text-white/35 sm:inline"
              lang="ja"
              aria-hidden="true"
            >
              血月
            </span>
            <a
              href={team.ctftime.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-11 items-center gap-2.5 font-mono text-[0.65rem] font-medium uppercase tracking-[0.18em] text-[#c9c9c9] transition-colors duration-200 hover:text-crimson"
            >
              CTFTIME / {team.ctftime.teamId}
              <ExternalLink
                size={13}
                strokeWidth={1.7}
                className="text-smoke transition-colors group-hover:text-crimson"
                aria-hidden="true"
              />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
