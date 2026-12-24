"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, RotateCcw, Search, X } from "lucide-react";
import { ArchiveEmptyState } from "@/components/writeups/ArchiveEmptyState";
import {
  WRITEUP_CATEGORIES,
  WRITEUP_DIFFICULTIES,
  type WriteupMeta,
} from "@/data/writeups";
import { formatLongDate } from "@/lib/utils";

type SortKey = "newest" | "oldest" | "title";

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title: A to Z" },
];

interface ArchiveExplorerProps {
  writeups: WriteupMeta[];
  initialCategory?: string;
}

function matchesQuery(writeup: WriteupMeta, query: string): boolean {
  if (!query) return true;
  const haystack = [
    writeup.title,
    writeup.description,
    writeup.category,
    writeup.competition,
    writeup.difficulty,
    writeup.author,
    ...writeup.tags,
  ]
    .join(" ")
    .toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function ArchiveExplorer({ writeups, initialCategory }: ArchiveExplorerProps) {
  const validInitialCategory =
    initialCategory && (WRITEUP_CATEGORIES as readonly string[]).includes(initialCategory)
      ? initialCategory
      : "all";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(validInitialCategory);
  const [competition, setCompetition] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const competitions = useMemo(
    () =>
      Array.from(new Set(writeups.map((writeup) => writeup.competition))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [writeups],
  );

  const filtered = useMemo(() => {
    const trimmedQuery = query.trim();
    return writeups
      .filter((writeup) => {
        if (category !== "all" && writeup.category !== category) return false;
        if (competition !== "all" && writeup.competition !== competition) return false;
        if (difficulty !== "all" && writeup.difficulty !== difficulty) return false;
        return matchesQuery(writeup, trimmedQuery);
      })
      .sort((a, b) => {
        if (sort === "title") return a.title.localeCompare(b.title);
        const byDate = b.date.localeCompare(a.date);
        if (sort === "oldest") return -byDate || a.title.localeCompare(b.title);
        return byDate || a.title.localeCompare(b.title);
      });
  }, [category, competition, difficulty, query, sort, writeups]);

  const hasActiveFilters =
    query.trim() !== "" ||
    category !== "all" ||
    competition !== "all" ||
    difficulty !== "all" ||
    sort !== "newest";

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setCompetition("all");
    setDifficulty("all");
    setSort("newest");
  }

  return (
    <div>
      <div className="border-y border-line py-7 sm:py-8">
        <div className="grid gap-4 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6 lg:col-span-4">
            <label htmlFor="archive-search" className="field-label">
              Search writeups
            </label>
            <div className="relative">
              <Search
                size={15}
                strokeWidth={1.7}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#7c7c7c]"
                aria-hidden="true"
              />
              <input
                id="archive-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, tag, competition or author"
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

          <div className="md:col-span-3 lg:col-span-2">
            <label htmlFor="archive-category" className="field-label">
              Category
            </label>
            <div className="relative">
              <select
                id="archive-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="field-control"
              >
                <option value="all">All categories</option>
                {WRITEUP_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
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

          <div className="md:col-span-3 lg:col-span-2">
            <label htmlFor="archive-competition" className="field-label">
              Competition
            </label>
            <div className="relative">
              <select
                id="archive-competition"
                value={competition}
                onChange={(event) => setCompetition(event.target.value)}
                disabled={competitions.length === 0}
                className="field-control disabled:cursor-not-allowed disabled:opacity-55"
              >
                <option value="all">All competitions</option>
                {competitions.map((item) => (
                  <option key={item} value={item}>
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

          <div className="md:col-span-6 lg:col-span-2">
            <label htmlFor="archive-difficulty" className="field-label">
              Difficulty
            </label>
            <div className="relative">
              <select
                id="archive-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                className="field-control"
              >
                <option value="all">All levels</option>
                {WRITEUP_DIFFICULTIES.map((item) => (
                  <option key={item} value={item}>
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

          <div className="md:col-span-6 lg:col-span-2">
            <label htmlFor="archive-sort" className="field-label">
              Sort by
            </label>
            <div className="relative">
              <select
                id="archive-sort"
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
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p
            className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#9a9a9a]"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {writeups.length === 0
              ? "Published writeups: 00"
              : hasActiveFilters
                ? `Showing ${filtered.length} of ${writeups.length} published writeups`
                : `Showing all ${writeups.length} published ${
                    writeups.length === 1 ? "writeup" : "writeups"
                  }`}
          </p>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex min-h-9 items-center gap-2 border border-[#2c2c2c] px-3 font-mono text-[0.6rem] font-medium uppercase tracking-[0.12em] text-[#cfcfcf] transition-colors enabled:hover:border-crimson enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <RotateCcw size={12} aria-hidden="true" />
            Reset filters
          </button>
        </div>
      </div>

      {writeups.length === 0 ? (
        <div className="mt-10">
          <ArchiveEmptyState variant="full" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10">
          <ArchiveEmptyState filtered onReset={resetFilters} />
        </div>
      ) : (
        <div className="mt-4">
          {filtered.map((writeup, index) => (
            <Link
              key={writeup.slug}
              href={`/writeups/${writeup.slug}`}
              className="archive-row group px-1 md:grid-cols-[8.5rem_minmax(0,1fr)_auto] md:items-start md:gap-8 md:px-4"
            >
              <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1.5">
                <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-crimson">
                  Entry {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[0.65rem] tracking-[0.02em] text-[#8f8f8f]">
                  {formatLongDate(writeup.date)}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6rem] font-medium uppercase tracking-[0.14em]">
                  <span className="text-[#e2b9b9]">{writeup.category}</span>
                  <span aria-hidden="true" className="text-[#555]">
                    /
                  </span>
                  <span className="text-[#a8a8a8]">{writeup.competition}</span>
                  <span aria-hidden="true" className="text-[#555]">
                    /
                  </span>
                  <span className="text-[#a8a8a8]">{writeup.difficulty}</span>
                </div>

                <h2 className="archive-row__title mt-2 font-sans text-[1.35rem] font-medium leading-snug tracking-[-0.025em] text-ink sm:text-[1.55rem]">
                  {writeup.title}
                </h2>
                <p className="mt-2 max-w-[46rem] text-[0.93rem] leading-[1.78] text-[#a1a1a1]">
                  {writeup.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[0.6rem] uppercase tracking-[0.13em] text-[#7f7f7f]">
                  <span>By {writeup.author}</span>
                  <span>{writeup.readingTime} min read</span>
                  {writeup.tags.slice(0, 4).map((tag) => (
                    <span key={tag} className="text-[#a0a0a0]">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="hidden h-11 w-11 items-center justify-center border border-[#352020] text-[#c4c4c4] transition-colors duration-300 group-hover:border-crimson group-hover:bg-blood group-hover:text-white md:flex md:self-center">
                <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <span className="sr-only">Read writeup: {writeup.title}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
