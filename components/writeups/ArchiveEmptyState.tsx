import Link from "next/link";
import { ArrowUpRight, ExternalLink, FileText } from "lucide-react";
import { WRITEUP_CATEGORIES } from "@/data/writeups";
import { team } from "@/data/team";

interface ArchiveEmptyStateProps {
  variant?: "full" | "compact";
  /** When filters are active but nothing matches, show a reset prompt instead. */
  filtered?: boolean;
  onReset?: () => void;
}

export function ArchiveEmptyState({
  variant = "full",
  filtered = false,
  onReset,
}: ArchiveEmptyStateProps) {
  if (filtered) {
    return (
      <div className="border border-line bg-[#060606] px-5 py-14 text-center sm:px-8 sm:py-16">
        <p className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.18em] text-crimson">
          No matches
        </p>
        <p className="mt-3 font-sans text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl">
          No writeups match these filters.
        </p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-smoke">
          Try a different keyword, category, competition or difficulty level.
        </p>
        {onReset ? (
          <button type="button" onClick={onReset} className="btn btn--outline btn--sm mt-6">
            Clear filters
          </button>
        ) : null}
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div className="relative overflow-hidden border border-line bg-[#060606]">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom_left,black,transparent_70%)]"
        />
        <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="max-w-xl">
            <p className="inline-flex h-10 w-10 items-center justify-center border border-[#3a1c1c] bg-[#0e0707] text-crimson">
              <FileText size={18} strokeWidth={1.6} aria-hidden="true" />
            </p>
            <p className="mono-label mt-5 text-[#c9a3a3]">Archive status / Empty</p>
            <p className="mt-2 font-sans text-[1.35rem] font-medium leading-snug tracking-[-0.025em] text-ink sm:text-[1.55rem]">
              No writeups have been published yet.
            </p>
            <p className="mt-3 text-[0.92rem] leading-[1.8] text-[#a1a1a1]">
              The archive is ready. When the team publishes its first writeup, it will appear here
              with its competition, category, difficulty and reading time.
            </p>
          </div>
          <Link href="/writeups" className="btn btn--outline btn--sm shrink-0">
            Visit the archive
            <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden border border-line bg-[#060606]">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom_right,black,transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blood/10 blur-[90px]"
      />
      <span
        aria-hidden="true"
        lang="ja"
        className="pointer-events-none absolute right-6 top-6 hidden font-jp text-5xl tracking-[0.2em] text-white/[0.06] sm:block"
      >
        影
      </span>

      <div className="relative grid gap-10 px-5 py-12 sm:px-9 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-20">
        <div className="lg:col-span-7">
          <p className="inline-flex h-11 w-11 items-center justify-center border border-[#3a1c1c] bg-[#0e0707] text-crimson">
            <FileText size={19} strokeWidth={1.6} aria-hidden="true" />
          </p>
          <p className="mt-6 font-mono text-[0.64rem] font-medium uppercase tracking-[0.18em] text-crimson">
            Archive status / Empty
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.9rem,7vw,4.8rem)] leading-[0.86] tracking-[0.01em] text-ink">
            No writeups published yet<span className="text-crimson">.</span>
          </h2>
          <p className="mt-5 max-w-[36rem] text-[0.98rem] leading-[1.85] text-[#ababab]">
            Bl0odM0on has not published any writeups on this site yet. Nothing here is placeholder
            content. Each entry will be added only when a real writeup, with its competition and
            author, is ready to share.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={team.ctftime.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              Follow on CTFtime
              <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <Link href="/achievements" className="btn btn--outline">
              See the battle record
              <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="border-t border-line pt-6 lg:mt-16">
            <p className="mono-label">Every published writeup lists</p>
            <ul className="mt-4 space-y-0">
              {[
                ["01", "Competition and category"],
                ["02", "Difficulty and reading time"],
                ["03", "Author and publication date"],
                ["04", "Full technical breakdown and references"],
              ].map(([index, label]) => (
                <li
                  key={index}
                  className="flex items-baseline gap-4 border-b border-[#1c1c1c] py-3.5 text-sm text-[#c4c4c4]"
                >
                  <span className="font-mono text-[0.62rem] tracking-[0.14em] text-crimson">
                    {index}
                  </span>
                  {label}
                </li>
              ))}
            </ul>

            <p className="mono-label mt-7">Categories in the archive</p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5">
              {WRITEUP_CATEGORIES.map((category) => (
                <li key={category} className="topic-tag">
                  {category}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
