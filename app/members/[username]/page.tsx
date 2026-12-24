import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { SmartLink } from "@/components/ui/SmartLink";
import { getMemberByUsername, getMemberPageHref, members } from "@/data/members";
import { createPageMetadata } from "@/lib/metadata";
import { safeExternalUrl } from "@/lib/utils";

interface MemberPageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: MemberPageProps): Promise<Metadata> {
  const { username } = await params;
  const member = getMemberByUsername(username);
  if (!member) {
    return { title: "Member not found" };
  }

  return createPageMetadata({
    title: member.username,
    description: `${member.username} is one of the eight registered members of Bl0odM0on, an Indian Capture The Flag team also known as Cyber Moon.`,
    path: getMemberPageHref(member),
    type: "profile",
  });
}

export default async function MemberPage({ params }: MemberPageProps) {
  const { username } = await params;
  const member = getMemberByUsername(username);
  if (!member) notFound();

  const index = members.findIndex((item) => item.slug === member.slug);
  const previous = members[(index - 1 + members.length) % members.length];
  const next = members[(index + 1) % members.length];
  const ctftimeId = member.profileUrl.split("/").filter(Boolean).pop() ?? "";
  const github = safeExternalUrl(member.github);
  const linkedin = safeExternalUrl(member.linkedin);
  const website = safeExternalUrl(member.website);
  const hasOptionalDetails = Boolean(
    member.bio || member.specialization || member.joinedLabel || github || linkedin || website,
  );

  return (
    <div className="relative overflow-hidden pb-24 pt-[calc(var(--nav-height)+2.5rem)] sm:pb-32 sm:pt-[calc(var(--nav-height)+4rem)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-[32rem] w-[32rem] rounded-full bg-blood/[0.08] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute left-0 top-1/3 h-64 w-64 opacity-20 [mask-image:linear-gradient(to_top_right,black,transparent)]"
      />

      <div className="container-shell relative">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#8d8d8d]"
        >
          <SmartLink href="/#members" className="transition-colors hover:text-white">
            Members
          </SmartLink>
          <span aria-hidden="true" className="text-[#555]">
            /
          </span>
          <span aria-current="page" className="normal-case tracking-[0.08em] text-[#c9a3a3]">
            {member.username}
          </span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-height)+2.25rem)]">
              <figure className="relative aspect-[4/5] w-full max-w-[30rem] overflow-hidden border border-[#2c1515] bg-panel">
              <Image
                src={member.avatar}
                alt={`${member.username} illustrated as ${member.archetype.toLowerCase()} beneath the blood moon`}
                fill
                priority
                sizes="(min-width: 1024px) 38vw, (min-width: 640px) 30rem, 100vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25"
              />
              <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-4 p-4 sm:p-5">
                <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.18em] text-white/80">
                  Portrait / {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  lang="ja"
                  aria-hidden="true"
                  className="font-jp text-lg tracking-[0.26em] text-white/50"
                >
                  影
                </span>
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                <span className="font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.15em] text-white/70">
                  Original artwork
                  <br />
                  {member.archetype}
                </span>
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-white/50">
                  08 / {String(index + 1).padStart(2, "0")}
                </span>
                </figcaption>
              </figure>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-2">
            <p className="eyebrow eyebrow--plain text-[#c9a3a3]">
              Registered member / {String(index + 1).padStart(2, "0")} of 08
            </p>
            <h1 className="mt-4 break-words font-display text-[clamp(3.3rem,9vw,7rem)] leading-[0.86] tracking-[0.012em] text-ink">
              {member.username}
            </h1>
            <p className="mt-4 font-sans text-[1.05rem] text-[#bdbdbd] sm:text-[1.15rem]">
              {member.archetype}
              <span className="text-[#7b7b7b]"> / Artwork motif</span>
            </p>

            <p className="mt-6 max-w-[36rem] text-[0.98rem] leading-[1.85] text-[#ababab]">
              {member.username} is one of the eight registered members of Bl0odM0on, an Indian
              Capture The Flag team also known as Cyber Moon.
            </p>

            {member.bio ? (
              <div className="mt-7 max-w-[36rem] border-t border-line pt-5">
                <p className="mono-label mb-2">Bio</p>
                <p className="text-[0.95rem] leading-[1.82] text-[#bdbdbd]">{member.bio}</p>
              </div>
            ) : null}

            {member.specialization || member.joinedLabel ? (
              <dl className="mt-7 grid max-w-[36rem] gap-5 border-t border-line pt-5 sm:grid-cols-2">
                {member.specialization ? (
                  <div>
                    <dt className="field-label">Focus</dt>
                    <dd className="text-sm text-[#d6d6d6]">{member.specialization}</dd>
                  </div>
                ) : null}
                {member.joinedLabel ? (
                  <div>
                    <dt className="field-label">Joined</dt>
                    <dd className="text-sm text-[#d6d6d6]">{member.joinedLabel}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}

            <dl className="mt-8 grid max-w-[36rem] grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6 sm:grid-cols-3">
              <div>
                <dt className="field-label">CTFtime username</dt>
                <dd className="break-words font-mono text-sm text-ink">{member.username}</dd>
              </div>
              <div>
                <dt className="field-label">CTFtime ID</dt>
                <dd className="font-mono text-sm text-ink">#{ctftimeId}</dd>
              </div>
              <div>
                <dt className="field-label">Team</dt>
                <dd className="font-mono text-sm text-ink">Bl0odM0on</dd>
              </div>
            </dl>

            {github || linkedin || website ? (
              <div className="mt-6 flex max-w-[36rem] flex-wrap gap-x-6 gap-y-3 border-b border-line pb-6">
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
                    <ExternalLink size={14} aria-hidden="true" /> Website
                  </a>
                ) : null}
              </div>
            ) : null}

            <p className="mt-5 max-w-[36rem] text-[0.84rem] leading-[1.75] text-[#8d8d8d]">
              {hasOptionalDetails
                ? "This profile shows only details supplied by the team."
                : "Details on this profile are limited to information supplied by the team. A biography, focus area, join date or external links will appear here only when provided."}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={member.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary w-full sm:w-auto"
              >
                CTFtime profile
                <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
                <span className="sr-only">for {member.username} (opens in a new tab)</span>
              </a>
              <SmartLink href="/#members" className="btn btn--outline w-full sm:w-auto">
                Back to the roster
                <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
              </SmartLink>
            </div>
          </div>
        </div>

        <nav
          aria-label="Member navigation"
          className="mt-16 grid gap-4 border-t border-line pt-8 sm:mt-20 md:grid-cols-2"
        >
          <Link
            href={getMemberPageHref(previous)}
            className="group flex items-center gap-4 border border-line bg-[#060606] p-4 transition-colors hover:border-[#5a2020] sm:p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#352020] text-[#c4c4c4] transition-colors group-hover:border-crimson group-hover:bg-blood group-hover:text-white">
              <ArrowLeft size={17} strokeWidth={1.6} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-mono text-[0.6rem] font-medium uppercase tracking-[0.16em] text-[#8f8f8f]">
                Previous member
              </span>
              <span className="mt-1 block truncate font-display text-[1.7rem] leading-none tracking-[0.02em] text-ink transition-colors group-hover:text-crimson">
                {previous.username}
              </span>
            </span>
          </Link>

          <Link
            href={getMemberPageHref(next)}
            className="group flex items-center justify-end gap-4 border border-line bg-[#060606] p-4 text-right transition-colors hover:border-[#5a2020] sm:p-5"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[0.6rem] font-medium uppercase tracking-[0.16em] text-[#8f8f8f]">
                Next member
              </span>
              <span className="mt-1 block truncate font-display text-[1.7rem] leading-none tracking-[0.02em] text-ink transition-colors group-hover:text-crimson">
                {next.username}
              </span>
            </span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#352020] text-[#c4c4c4] transition-colors group-hover:border-crimson group-hover:bg-blood group-hover:text-white">
              <ArrowRight size={17} strokeWidth={1.6} aria-hidden="true" />
            </span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
