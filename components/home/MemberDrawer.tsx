"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, ExternalLink, Globe, X } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { getMemberPageHref, type Member } from "@/data/members";
import { lockPageScroll } from "@/lib/scroll";
import { safeExternalUrl } from "@/lib/utils";

interface MemberDrawerProps {
  member: Member;
  index: number;
  onClose: () => void;
}

export function MemberDrawer({ member, index, onClose }: MemberDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = `member-drawer-title-${member.slug}`;
  const ctftimeId = member.profileUrl.split("/").filter(Boolean).pop() ?? "";

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    lockPageScroll(true);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60);

    function getFocusable() {
      return Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      lockPageScroll(false);
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [onClose]);

  const website = safeExternalUrl(member.website);
  const github = safeExternalUrl(member.github);
  const linkedin = safeExternalUrl(member.linkedin);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <motion.button
        type="button"
        aria-label="Close member profile"
        className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
        tabIndex={-1}
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="drawer-panel relative flex h-full w-full max-w-[31rem] flex-col overflow-y-auto overscroll-contain"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#2a1515] bg-[#070505]/95 px-5 py-4 backdrop-blur sm:px-7">
          <span className="eyebrow eyebrow--plain text-[#b08a8a]">
            Roster / {String(index + 1).padStart(2, "0")} of 08
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="flex h-10 w-10 items-center justify-center border border-[#3a2020] text-ink transition-colors hover:border-crimson hover:bg-blood hover:text-white"
          >
            <X size={19} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#2a1515] bg-black">
          <Image
            src={member.avatar}
            alt={`${member.username} illustrated as ${member.archetype.toLowerCase()} beneath the blood moon`}
            fill
            sizes="(min-width: 640px) 31rem, 100vw"
            className="object-cover object-[center_26%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#060606] via-transparent to-transparent"
          />
          <span
            lang="ja"
            aria-hidden="true"
            className="absolute right-5 top-5 font-jp text-2xl tracking-[0.24em] text-white/35"
          >
            影
          </span>
        </div>

        <div className="flex flex-1 flex-col px-5 pb-8 pt-6 sm:px-7 sm:pb-10 sm:pt-7">
          <p className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.18em] text-crimson">
            Registered member
          </p>
          <h2
            id={titleId}
            className="mt-3 font-display text-[clamp(3.2rem,12vw,4.4rem)] leading-[0.86] tracking-[0.015em] text-ink"
          >
            {member.username}
          </h2>
          <p className="mt-3 font-sans text-[0.98rem] text-[#bdbdbd]">
            {member.archetype}
            <span className="text-[#777]"> / Original portrait</span>
          </p>

          <p className="mt-5 max-w-[27rem] text-sm leading-[1.8] text-[#a3a3a3]">
            One of the eight registered members of Bl0odM0on, also known as Cyber Moon. This profile
            displays only details supplied by the team.
          </p>

          {member.bio ? (
            <div className="mt-6 border-t border-line pt-5">
              <p className="mono-label mb-2">Bio</p>
              <p className="text-sm leading-[1.8] text-[#bdbdbd]">{member.bio}</p>
            </div>
          ) : null}

          {member.specialization || member.joinedLabel ? (
            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
              {member.specialization ? (
                <div>
                  <dt className="mono-label mb-1">Focus</dt>
                  <dd className="text-sm text-[#d6d6d6]">{member.specialization}</dd>
                </div>
              ) : null}
              {member.joinedLabel ? (
                <div>
                  <dt className="mono-label mb-1">Joined</dt>
                  <dd className="text-sm text-[#d6d6d6]">{member.joinedLabel}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}

          {github || linkedin || website ? (
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5">
              {github ? (
                <a href={github} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  <GithubIcon size={14} /> GitHub
                </a>
              ) : null}
              {linkedin ? (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  <LinkedinIcon size={14} /> LinkedIn
                </a>
              ) : null}
              {website ? (
                <a href={website} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  <Globe size={14} aria-hidden="true" /> Website
                </a>
              ) : null}
            </div>
          ) : null}

          <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-line py-5">
            <div>
              <dt className="mono-label mb-1">CTFtime ID</dt>
              <dd className="font-mono text-sm text-ink">#{ctftimeId}</dd>
            </div>
            <div>
              <dt className="mono-label mb-1">Team</dt>
              <dd className="font-mono text-sm text-ink">Bl0odM0on</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={member.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary w-full sm:w-auto"
            >
              CTFtime profile
              <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <Link
              href={getMemberPageHref(member)}
              onClick={onClose}
              className="btn btn--outline w-full sm:w-auto"
            >
              Open full profile
              <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
