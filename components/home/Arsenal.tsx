"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArsenalVisual } from "@/components/home/ArsenalVisual";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { arsenalDomains } from "@/data/arsenal";

gsap.registerPlugin(ScrollTrigger);

export interface RelatedWriteup {
  slug: string;
  title: string;
  category: string;
  competition: string;
}

interface ArsenalProps {
  writeups?: RelatedWriteup[];
}

export function Arsenal({ writeups = [] }: ArsenalProps) {
  const [activeId, setActiveId] = useState(arsenalDomains[0].id);
  const [openId, setOpenId] = useState<string | null>(arsenalDomains[0].id);
  const active = arsenalDomains.find((domain) => domain.id === activeId) ?? arsenalDomains[0];

  function toggle(id: string) {
    setActiveId(id);
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <section id="arsenal" className="section-pad relative overflow-hidden border-y border-line bg-panel">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 h-[30rem] w-[30rem] rounded-full bg-blood/[0.07] blur-[130px]"
      />
      <div className="container-shell relative">
        <Reveal>
          <SectionLabel index="02" label="Arsenal" aside="Eight domains / One practice" />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h2 className="section-title">
              Our Arsenal<span className="text-crimson">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[27rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              Eight domains we explore through Capture The Flag challenges and study. This is a
              working map of what we practise, not a list of certifications or services.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-9 xl:gap-14">
          <div className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-[calc(var(--nav-height)+2.25rem)]">
              <Reveal>
                <div className="relative overflow-hidden border border-[#2c1515] bg-[#060303]">
                  <ArsenalVisual domainId={active.id} index={active.index} variant="desktop" />
                  <div className="flex items-center justify-between gap-4 border-t border-[#2c1515] bg-black/70 px-5 py-4">
                    <div>
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-[#a17070]">
                        Domain {active.index} / 08
                      </p>
                      <p className="mt-1 font-sans text-lg font-medium tracking-[-0.015em] text-ink">
                        {active.title}
                      </p>
                    </div>
                    <span
                      lang="ja"
                      aria-hidden="true"
                      className="font-jp text-xl tracking-[0.2em] text-blood-dark"
                    >
                      影
                    </span>
                  </div>
                </div>
                <p className="mt-4 font-mono text-[0.6rem] uppercase tracking-[0.15em] text-[#777]">
                  Hover or focus a domain to change the study
                </p>
              </Reveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t border-line">
              {arsenalDomains.map((domain) => {
                const isOpen = openId === domain.id;
                const isActive = activeId === domain.id;
                const related = writeups
                  .filter((writeup) => writeup.category === domain.writeupCategory)
                  .slice(0, 3);
                const panelId = `arsenal-panel-${domain.id}`;
                const triggerId = `arsenal-trigger-${domain.id}`;

                return (
                  <div key={domain.id} className="arsenal-row" data-active={isActive}>
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        className="arsenal-trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(domain.id)}
                        onMouseEnter={() => setActiveId(domain.id)}
                        onFocus={() => setActiveId(domain.id)}
                      >
                        <span className="w-6 font-mono text-[0.66rem] font-medium tracking-[0.12em] text-crimson">
                          {domain.index}
                        </span>
                        <span className="arsenal-title">{domain.title}</span>
                        <span
                          className={`flex h-9 w-9 items-center justify-center border transition-colors duration-300 ${
                            isOpen
                              ? "border-blood bg-blood text-white"
                              : "border-[#3a3a3a] text-[#b9b9b9]"
                          }`}
                          aria-hidden="true"
                        >
                          {isOpen ? (
                            <Minus size={16} strokeWidth={1.7} />
                          ) : (
                            <Plus size={16} strokeWidth={1.7} />
                          )}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                          onAnimationComplete={() => ScrollTrigger.refresh()}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-8 pl-[3.25rem] pr-2 sm:pl-[3.9rem] sm:pr-8">
                            <div className="mb-6 overflow-hidden border border-[#2c1515] bg-[#060303] lg:hidden">
                              <ArsenalVisual
                                domainId={domain.id}
                                index={domain.index}
                                variant="mobile"
                              />
                            </div>

                            <p className="max-w-[35rem] font-sans text-[1.05rem] font-medium leading-[1.65] tracking-[-0.01em] text-[#e4e4e4]">
                              {domain.summary}
                            </p>
                            <p className="mt-3 max-w-[37rem] text-[0.93rem] leading-[1.82] text-[#a2a2a2]">
                              {domain.detail}
                            </p>

                            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label={`${domain.title} topics`}>
                              {domain.topics.map((topic) => (
                                <li key={topic} className="topic-tag">
                                  {topic}
                                </li>
                              ))}
                            </ul>

                            {related.length > 0 ? (
                              <div className="mt-7 border-t border-line pt-4">
                                <p className="mono-label mb-2">Related writeups</p>
                                <ul className="space-y-1">
                                  {related.map((writeup) => (
                                    <li key={writeup.slug}>
                                      <Link
                                        href={`/writeups/${writeup.slug}`}
                                        className="group inline-flex items-baseline gap-2 py-1 font-sans text-sm text-[#d6d6d6] transition-colors hover:text-crimson"
                                      >
                                        <span>{writeup.title}</span>
                                        <span className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-[#777]">
                                          {writeup.competition}
                                        </span>
                                        <ArrowUpRight
                                          size={13}
                                          className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                          aria-hidden="true"
                                        />
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ) : null}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
