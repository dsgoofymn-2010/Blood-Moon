"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { RatingChart } from "@/components/home/RatingChart";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  competitions,
  competitionMeta,
  getCompetitionYears,
  getTopFinishes,
  sumRatingPoints,
  type Competition,
} from "@/data/competitions";
import { cn, formatDecimal, formatInteger, formatLongDate } from "@/lib/utils";

type SortKey = "placement-asc" | "placement-desc" | "rating-desc" | "rating-asc";

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "placement-asc", label: "Placement: best first" },
  { value: "placement-desc", label: "Placement: lowest first" },
  { value: "rating-desc", label: "Rating points: high to low" },
  { value: "rating-asc", label: "Rating points: low to high" },
];

/**
 * Compact form for matching across symbols, currency glyphs and punctuation.
 * A second pass folds common leetspeak digits so "n1ph3rs" also finds
 * "$N1PH€RS 3.0 CTF".
 */
function compact(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/€/g, "e")
    .replace(/\$/g, "s")
    .replace(/[^a-z0-9]/g, "");
}

function foldLeet(value: string): string {
  return value.replace(/[013456789]/g, (char) => {
    switch (char) {
      case "0":
        return "o";
      case "1":
        return "i";
      case "3":
        return "e";
      case "4":
        return "a";
      case "5":
        return "s";
      case "6":
        return "g";
      case "7":
        return "t";
      case "8":
        return "b";
      default:
        return "g";
    }
  });
}

function filterAndSort(
  list: Competition[],
  query: string,
  year: string,
  sort: SortKey,
): Competition[] {
  const raw = query.trim().toLowerCase();
  const compactQuery = compact(raw);
  const foldedQuery = foldLeet(compactQuery);

  return list
    .filter((event) => {
      if (year !== "all" && String(event.year) !== year) return false;
      if (!raw) return true;
      const compactName = compact(event.name);
      return (
        event.name.toLowerCase().includes(raw) ||
        compactName.includes(compactQuery) ||
        foldLeet(compactName).includes(foldedQuery)
      );
    })
    .sort((a, b) => {
      switch (sort) {
        case "placement-desc":
          return b.rank - a.rank || a.name.localeCompare(b.name);
        case "rating-desc":
          return b.ratingPoints - a.ratingPoints || a.rank - b.rank;
        case "rating-asc":
          return a.ratingPoints - b.ratingPoints || a.rank - b.rank;
        default:
          return a.rank - b.rank || b.ratingPoints - a.ratingPoints;
      }
    });
}

interface AchievementsProps {
  /** Server-rendered CTFtime panel, passed from the page. */
  ctftimePanel: ReactNode;
  /** Adds the fixed-header offset when used as the dedicated page body. */
  page?: boolean;
}

export function Achievements({ ctftimePanel, page = false }: AchievementsProps) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [sort, setSort] = useState<SortKey>("placement-asc");

  const years = useMemo(() => getCompetitionYears(competitions), []);
  const topFinishes = useMemo(() => getTopFinishes(competitions).slice(0, 2), []);
  const totalRatingPoints = useMemo(() => sumRatingPoints(competitions), []);
  const visible = useMemo(
    () => filterAndSort(competitions, query, year, sort),
    [query, year, sort],
  );

  const hasActiveFilters = query.trim() !== "" || year !== "all" || sort !== "placement-asc";
  const HeadingTag = page ? "h1" : "h2";

  function resetFilters() {
    setQuery("");
    setYear("all");
    setSort("placement-asc");
  }

  return (
    <section
      id={page ? undefined : "achievements"}
      aria-labelledby="achievements-heading"
      className={cn(
        "relative overflow-hidden bg-background",
        page
          ? "pb-24 pt-[calc(var(--nav-height)+3.25rem)] sm:pb-32 sm:pt-[calc(var(--nav-height)+5rem)]"
          : "section-pad border-t border-line",
      )}
    >
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-25 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[38%] h-[28rem] w-[28rem] rounded-full bg-blood/[0.055] blur-[130px]"
      />

      <div className="container-shell relative">
        <Reveal>
          <SectionLabel index="04" label="Achievements" aside={`CTFtime record / ${competitionMeta.recordYear}`} />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <HeadingTag id="achievements-heading" className="section-title">
              Battle Record<span className="text-crimson">.</span>
            </HeadingTag>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[28rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              Eight competitions recorded on CTFtime for the 2026 season. Placements, CTF Points and
              CTFtime Rating Points are listed exactly as recorded on the team profile.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-12 lg:gap-6">
          {topFinishes.map((event, index) => (
            <Reveal
              key={event.id}
              delay={index * 0.08}
              className={index === 0 ? "lg:col-span-7" : "lg:col-span-5 lg:mt-12"}
            >
              <article
                className={cn(
                  "record-highlight flex h-full flex-col p-6 sm:p-8",
                  index === 0 ? "lg:p-10" : "lg:p-8",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="mono-label text-[#e2b9b9]">
                    {index === 0 ? "Best placement" : "Second-best placement"}
                  </p>
                  <span className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-[#949494]">
                    Top 100 finish / 0{index + 1}
                  </span>
                </div>

                <p className="record-rank mt-6">#{event.rank}</p>

                <div className="mt-5 border-t border-[#4a1c1c] pt-5">
                  <h3 className="font-sans text-[1.35rem] font-medium leading-tight tracking-[-0.025em] text-ink sm:text-[1.55rem]">
                    {event.name}
                  </h3>
                  <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
                    <div>
                      <p className="font-display text-[2.2rem] leading-none text-ink">
                        {formatDecimal(event.ratingPoints)}
                      </p>
                      <p className="mono-label mt-2">CTFtime Rating Points</p>
                    </div>
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline btn--sm"
                    >
                      Event page
                      <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
                      <span className="sr-only">for {event.name} (opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.05}>
          <div className="mt-16 border-y border-line py-7 sm:mt-20 sm:py-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mono-label">Recorded scoreboard</p>
                <h3 className="mt-2 font-display text-[2.5rem] leading-[0.9] tracking-[0.01em] text-ink sm:text-[3rem]">
                  Every result, one table<span className="text-crimson">.</span>
                </h3>
              </div>
              <p
                className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-[#9a9a9a] sm:text-right"
                aria-live="polite"
                aria-atomic="true"
              >
                {hasActiveFilters
                  ? `Showing ${visible.length} of ${competitions.length}`
                  : `Showing all ${competitions.length}`}
              </p>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-12 md:items-end">
              <div className="md:col-span-6 lg:col-span-5">
                <label htmlFor="competition-search" className="field-label">
                  Search events
                </label>
                <div className="relative">
                  <Search
                    size={15}
                    strokeWidth={1.7}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7c7c7c]"
                    aria-hidden="true"
                  />
                  <input
                    id="competition-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by event name"
                    autoComplete="off"
                    className="field-control pl-9 pr-10"
                  />
                  {query ? (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[#8d8d8d] transition-colors hover:text-white"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="competition-year" className="field-label">
                  Year
                </label>
                <div className="relative">
                  <select
                    id="competition-year"
                    value={year}
                    onChange={(event) => setYear(event.target.value)}
                    className="field-control"
                  >
                    <option value="all">All years</option>
                    {years.map((item) => (
                      <option key={item} value={String(item)}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8d8d8d]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="competition-sort" className="field-label">
                  Sort by
                </label>
                <div className="relative">
                  <select
                    id="competition-sort"
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortKey)}
                    className="field-control"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8d8d8d]"
                    aria-hidden="true"
                  />
                </div>
              </div>

              <div className="flex md:col-span-12 lg:col-span-1 lg:justify-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasActiveFilters}
                  className="inline-flex h-[2.9rem] items-center justify-center gap-2 border border-[#2c2c2c] px-3.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.12em] text-[#cfcfcf] transition-colors enabled:hover:border-crimson enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="hidden overflow-x-auto md:block" data-testid="scoreboard-desktop">
          <table className="scoreboard-table w-full min-w-[680px]">
            <caption className="sr-only">
              Bl0odM0on 2026 recorded competitions, placements, CTF Points and CTFtime Rating
              Points
            </caption>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col" className="text-right">
                  Placement
                </th>
                <th scope="col" className="text-right">
                  CTF Points
                </th>
                <th scope="col" className="text-right">
                  CTFtime Rating Points
                </th>
              </tr>
            </thead>
            <tbody>
              {visible.map((event) => (
                <tr key={event.id}>
                  <td>
                    <a
                      href={event.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-baseline gap-2 font-sans text-[0.97rem] font-medium leading-snug tracking-[-0.01em] text-ink transition-colors hover:text-crimson"
                    >
                      {event.name}
                      <ExternalLink
                        size={12}
                        strokeWidth={1.7}
                        className="shrink-0 text-[#777] transition-colors group-hover:text-crimson"
                        aria-hidden="true"
                      />
                      <span className="sr-only">on CTFtime (opens in a new tab)</span>
                    </a>
                    <p className="mt-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-[#747474]">
                      CTFtime event / {event.year}
                    </p>
                  </td>
                  <td className="text-right">
                    <span
                      className={cn(
                        "font-display text-[1.7rem] leading-none tracking-[0.02em]",
                        event.rank <= 100 ? "text-crimson" : "text-ink",
                      )}
                    >
                      #{event.rank}
                    </span>
                  </td>
                  <td className="text-right font-mono text-[0.82rem] text-[#dedede]">
                    {formatInteger(event.points)}
                  </td>
                  <td className="text-right font-mono text-[0.82rem] text-[#ff7373]">
                    {formatDecimal(event.ratingPoints)}
                  </td>
                </tr>
              ))}

              {visible.length === 0 ? (
                <tr>
                  <td colSpan={4} className="!py-12 text-center">
                    <p className="font-sans text-base text-[#c4c4c4]">
                      No competitions match these filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="link-arrow mt-3 normal-case tracking-[0.08em]"
                    >
                      Clear filters
                      <RotateCcw size={13} aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <ul className="border-t border-line md:hidden" data-testid="scoreboard-mobile">
          {visible.map((event) => (
            <li key={event.id} className="border-b border-line py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <a
                    href={event.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-start gap-2 font-sans text-[1.02rem] font-medium leading-snug tracking-[-0.015em] text-ink transition-colors hover:text-crimson"
                  >
                    <span>{event.name}</span>
                    <ExternalLink
                      size={13}
                      strokeWidth={1.7}
                      className="mt-1 shrink-0 text-[#777] transition-colors group-hover:text-crimson"
                      aria-hidden="true"
                    />
                    <span className="sr-only">on CTFtime (opens in a new tab)</span>
                  </a>
                  <p className="mt-1.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-[#777]">
                    CTFtime event / {event.year}
                  </p>
                </div>
                <p
                  className={cn(
                    "shrink-0 font-display text-[2.35rem] leading-[0.85] tracking-[0.02em]",
                    event.rank <= 100 ? "text-crimson" : "text-ink",
                  )}
                >
                  #{event.rank}
                </p>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-[#1b1b1b] pt-3.5">
                <div>
                  <dt className="field-label">CTF Points</dt>
                  <dd className="font-mono text-[0.82rem] text-[#dedede]">
                    {formatInteger(event.points)}
                  </dd>
                </div>
                <div>
                  <dt className="field-label">CTFtime Rating Points</dt>
                  <dd className="font-mono text-[0.82rem] text-[#ff7373]">
                    {formatDecimal(event.ratingPoints)}
                  </dd>
                </div>
              </dl>
            </li>
          ))}

          {visible.length === 0 ? (
            <li className="border-b border-line py-10 text-center">
              <p className="font-sans text-base text-[#c4c4c4]">
                No competitions match these filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="link-arrow mt-3 normal-case tracking-[0.08em]"
              >
                Clear filters
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            </li>
          ) : null}
        </ul>

        <div className="mt-8 grid gap-5 border-l-2 border-blood pl-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          <div>
            <p className="mono-label text-[#e0bdbd]">CTF Points</p>
            <p className="mt-2 text-[0.82rem] leading-[1.72] text-[#9e9e9e]">
              {competitionMeta.notes.points}
            </p>
          </div>
          <div>
            <p className="mono-label text-[#e0bdbd]">CTFtime Rating Points</p>
            <p className="mt-2 text-[0.82rem] leading-[1.72] text-[#9e9e9e]">
              {competitionMeta.notes.ratingPoints}
            </p>
          </div>
          <div>
            <p className="mono-label text-[#e0bdbd]">Listed total</p>
            <p className="mt-2 text-[0.82rem] leading-[1.72] text-[#9e9e9e]">
              {formatDecimal(totalRatingPoints)} rating points across {competitions.length} events,
              with {getTopFinishes(competitions).length} top-100 finishes.
            </p>
          </div>
        </div>

        <div className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-12 lg:gap-7">
          <Reveal className="lg:col-span-8">
            <div className="flex h-full flex-col border border-line bg-[#060606] p-5 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mono-label">Rating contribution</p>
                  <h3 className="mt-2 font-sans text-[1.45rem] font-medium leading-tight tracking-[-0.025em] text-ink sm:text-[1.7rem]">
                    Where the {formatDecimal(totalRatingPoints)} comes from.
                  </h3>
                </div>
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#858585]">
                  CTFtime Rating Points / event
                </p>
              </div>

              <div className="mt-6">
                <RatingChart competitions={competitions} />
              </div>

              <p className="mt-4 border-t border-line pt-4 font-mono text-[0.6rem] leading-relaxed uppercase tracking-[0.13em] text-[#7f7f7f]">
                Bars show each event&rsquo;s contribution to the listed total. Placements and CTF
                Points stay in the scoreboard above.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-4">
            {ctftimePanel}
          </Reveal>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 font-mono text-[0.6rem] uppercase tracking-[0.13em] text-[#747474] sm:flex-row sm:items-center sm:justify-between">
          <p>Source: {competitionMeta.source}</p>
          <p className="flex items-center gap-2">
            Snapshot updated {formatLongDate(competitionMeta.updated)}
            <ArrowUpRight size={12} aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  );
}
