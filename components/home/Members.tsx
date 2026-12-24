"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { MemberDrawer } from "@/components/home/MemberDrawer";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { members, type Member } from "@/data/members";

const subscribeToMount = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

export function Members() {
  const [selected, setSelected] = useState<Member | null>(null);
  const mounted = useSyncExternalStore(subscribeToMount, getMountedSnapshot, getServerMountedSnapshot);

  const handleClose = useCallback(() => setSelected(null), []);

  const selectedIndex = selected
    ? members.findIndex((member) => member.slug === selected.slug)
    : -1;

  const drawer = (
    <AnimatePresence>
      {selected ? (
        <MemberDrawer key={selected.slug} member={selected} index={selectedIndex} onClose={handleClose} />
      ) : null}
    </AnimatePresence>
  );

  return (
    <section id="members" className="section-pad relative overflow-hidden bg-background">
      <div className="container-shell relative">
        <Reveal>
          <SectionLabel index="03" label="Roster" aside="08 registered members" />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h2 className="section-title">
              Eight Minds.
              <br />
              One Moon<span className="text-crimson">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[26rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              The eight registered members of Bl0odM0on. Each portrait is an original monochrome and
              crimson study set beneath the same moon.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-4 lg:gap-5">
          {members.map((member, index) => (
            <Reveal key={member.slug} delay={(index % 4) * 0.06}>
              <button
                type="button"
                className="member-card group block w-full text-left"
                onClick={() => setSelected(member)}
                aria-label={`Open profile for ${member.username}`}
                aria-haspopup="dialog"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#070404]">
                  <Image
                    src={member.avatar}
                    alt={`${member.username} illustrated as ${member.archetype.toLowerCase()} beneath the blood moon`}
                    fill
                    sizes="(min-width: 1024px) 24vw, (min-width: 640px) 46vw, 48vw"
                    className="member-card__image object-cover"
                  />
                  <div aria-hidden="true" className="member-card__overlay absolute inset-0" />

                  <span className="absolute left-3 top-3 font-mono text-[0.58rem] font-medium tracking-[0.18em] text-white/80 sm:left-4 sm:top-4">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 h-1.5 w-1.5 bg-crimson sm:right-4 sm:top-4"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5">
                    <p className="line-clamp-2 min-h-[2.2em] font-mono text-[0.52rem] font-medium uppercase leading-[1.15] tracking-[0.1em] text-[#d8b0b0] sm:min-h-0 sm:text-[0.6rem] sm:leading-normal sm:tracking-[0.15em]">
                      {member.archetype}
                    </p>
                    <h3 className="mt-1.5 truncate font-display text-[1.55rem] leading-none tracking-[0.025em] text-ink sm:text-[2rem] lg:text-[2.2rem]">
                      {member.username}
                    </h3>
                    <div className="member-card__reveal mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5">
                      <span className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.16em] text-white/75">
                        View profile
                      </span>
                      <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </button>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.08}>
          <div className="mt-9 flex items-center justify-between gap-4 border-t border-line pt-5">
            <p className="mono-label">Roster / 08 of 08</p>
            <p lang="ja" aria-hidden="true" className="font-jp text-xs tracking-[0.32em] text-blood-dark">
              武士
            </p>
          </div>
        </Reveal>
      </div>

      {mounted ? createPortal(drawer, document.body) : null}
    </section>
  );
}
