import { WindScene } from "@/components/ui/WindScene";
import type { Metadata } from "next";
import { ArchiveEmptyState } from "@/components/writeups/ArchiveEmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArchiveExplorer } from "@/components/writeups/ArchiveExplorer";
import { createPageMetadata } from "@/lib/metadata";
import { getAllWriteups, toWriteupMeta } from "@/lib/writeups";

export const metadata: Metadata = createPageMetadata({
  title: "Writeups",
  description:
    "The Bl0odM0on writeup archive. Search and filter technical Capture The Flag writeups by category, competition and difficulty.",
  path: "/writeups",
});

interface WriteupsPageProps {
  searchParams: Promise<{ category?: string | string[] }>;
}

export default async function WriteupsPage({ searchParams }: WriteupsPageProps) {
  const resolvedSearchParams = await searchParams;
  const rawCategory = resolvedSearchParams.category;
  const initialCategory = Array.isArray(rawCategory) ? rawCategory[0] : rawCategory;
  const writeups = getAllWriteups().map(toWriteupMeta);

  if (!writeups.length) {
    return (
      <section className="archive-banner archive-page">
        <WindScene scene="citadel" />
        <div className="container-shell">
          <h1 className="origin">The archive</h1>
          <ArchiveEmptyState />
        </div>
      </section>
    );
  }

  return (
    <div className="relative overflow-hidden pb-24 pt-[calc(var(--nav-height)+2.75rem)] sm:pb-32 sm:pt-[calc(var(--nav-height)+4.25rem)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] rounded-full bg-blood/[0.07] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-20 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
      />

      <div className="container-shell relative">
        <Reveal>
          <SectionLabel label="Writeups" aside="The archive / Field notes" />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h1 className="section-title">
              The Archive<span className="text-crimson">.</span>
            </h1>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[28rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              Technical notes from Bl0odM0on members. Search and filter by category, competition or
              difficulty as the archive grows.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 sm:mt-12">
          <ArchiveExplorer writeups={writeups} initialCategory={initialCategory} />
        </div>
      </div>
    </div>
  );
}
