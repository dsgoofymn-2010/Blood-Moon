import type { ComponentType } from "react";
import { ArrowUpRight, ExternalLink, Mail } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import {
  DiscordIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from "@/components/ui/BrandIcons";
import { SmartLink } from "@/components/ui/SmartLink";
import { getConfiguredSocials, type SocialKey } from "@/data/socials";
import { team } from "@/data/team";
import { getNextUpcomingEvent } from "@/data/events";
import { safeExternalUrl } from "@/lib/utils";

const FOOTER_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Arsenal", href: "/#arsenal" },
  { label: "Members", href: "/#members" },
  { label: "Achievements", href: "/achievements" },
  { label: "Writeups", href: "/writeups" },
];

type SocialIcon = ComponentType<{
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const SOCIAL_ICONS: Record<SocialKey, SocialIcon> = {
  github: GithubIcon,
  discord: DiscordIcon,
  linkedin: LinkedinIcon,
  email: Mail,
  instagram: InstagramIcon,
};

export function Footer() {
  const socials = getConfiguredSocials();
  const hasUpcomingEvent = getNextUpcomingEvent() !== null;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-line bg-[#040404]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[28rem] w-[28rem] rounded-full bg-blood/10 blur-[130px]"
      />
      <div className="container-shell relative pt-16 sm:pt-20">
        <div className="grid gap-12 pb-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <Logo />
            <p className="mt-6 max-w-sm font-sans text-xl leading-snug tracking-[-0.01em] text-[#dedede]">
              &ldquo;{team.tagline}&rdquo;
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-smoke">{team.description}</p>
          </div>

          <div className="lg:col-span-3">
            <p className="mono-label mb-5">Explore</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <SmartLink href={link.href} className="footer-link">
                    {link.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="mono-label mb-5">Profiles</p>
            <a
              href={team.ctftime.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 border-y border-line py-4 transition-colors hover:border-[#5a2020]"
            >
              <span>
                <span className="block font-mono text-[0.65rem] uppercase tracking-[0.16em] text-smoke">
                  CTFtime
                </span>
                <span className="mt-1 block font-sans text-base text-ink transition-colors group-hover:text-crimson">
                  {team.alias} / {team.ctftime.teamId}
                </span>
              </span>
              <ExternalLink
                size={17}
                strokeWidth={1.6}
                className="shrink-0 text-smoke transition-colors group-hover:text-crimson"
                aria-hidden="true"
              />
            </a>

            {socials.length > 0 ? (
              <div className="mt-6">
                <p className="mono-label mb-3">Connect</p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {socials.map((social) => {
                    const Icon = SOCIAL_ICONS[social.key];
                    const isMail = social.href.startsWith("mailto:");
                    const href = isMail ? social.href : safeExternalUrl(social.href) ?? social.href;
                    return (
                      <li key={social.key}>
                        <a
                          href={href}
                          {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                          className="footer-link"
                        >
                          <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                          {social.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            {hasUpcomingEvent ? (
              <SmartLink href="/#upcoming" className="link-arrow mt-7">
                Next competition
                <ArrowUpRight size={14} strokeWidth={1.7} aria-hidden="true" />
              </SmartLink>
            ) : null}
          </div>
        </div>

        <div className="relative -mx-1 overflow-hidden" aria-hidden="true">
          <p className="footer-watermark select-none text-center">Bl0odM0on</p>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#8b8b8b]">
            &copy; {year} Bl0odM0on. All rights reserved.
          </p>
          <p className="flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#8b8b8b]">
            <span lang="ja" className="font-jp text-xs tracking-[0.28em] text-[#a33]">
              血月
            </span>
            <span aria-hidden="true">/</span>
            <span>Under one moon</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
