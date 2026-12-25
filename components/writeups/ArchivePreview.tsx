import { WindScene } from "@/components/ui/WindScene";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ArchiveEmptyState } from "@/components/writeups/ArchiveEmptyState";
import type { WriteupMeta } from "@/data/writeups";
import { formatLongDate } from "@/lib/utils";

interface ArchivePreviewProps {
  writeups: WriteupMeta[];
}

export function ArchivePreview({ writeups }: ArchivePreviewProps) {
  const latest = writeups.slice(0, 3);

  if (latest.length === 0) {
    return (
      <section id="archive" className="archive-banner">
        <WindScene scene="citadel" />
        <Reveal className="container-shell">
          <SectionLabel label="The archive" />
          <ArchiveEmptyState variant="compact" />
        </Reveal>
      </section>
    );
  }

  return (
    <section
      id="archive"
      aria-labelledby="archive-preview-heading"
      className="section-pad relative overflow-hidden border-t border-line bg-background"
    >
      <div className="container-shell relative">
        <Reveal>
          <SectionLabel label="Archive" aside="Field notes / Writeups" />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h2 id="archive-preview-heading" className="section-title">
              The Archive<span className="text-crimson">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[27rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              Technical writeups from Bl0odM0on members. Each entry lists its competition, category,
              difficulty and author so you can follow the reasoning from first look to final flag.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.05} className="mt-10 sm:mt-14">
          <div>
            {latest.map((writeup, index) => (
              <Link
                key={writeup.slug}
                href={`/writeups/${writeup.slug}`}
                className="archive-row group px-1 md:grid-cols-[8.5rem_minmax(0,1fr)_auto] md:items-start md:gap-8 md:px-4"
              >
                <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1.5">
                  <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-crimson">
                    Entry {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[0.65rem] text-[#8f8f8f]">
                    {formatLongDate(writeup.date)}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.6rem] font-medium uppercase tracking-[0.14em] text-[#a8a8a8]">
                    <span className="text-[#e2b9b9]">{writeup.category}</span>
                    <span aria-hidden="true" className="text-[#555]">
                      /
                    </span>
                    <span>{writeup.competition}</span>
                  </div>
                  <h3 className="archive-row__title mt-2 font-sans text-[1.35rem] font-medium leading-snug tracking-[-0.025em] text-ink sm:text-[1.55rem]">
                    {writeup.title}
                  </h3>
                  <p className="mt-2 max-w-[46rem] text-[0.93rem] leading-[1.78] text-[#a1a1a1]">
                    {writeup.description}
                  </p>
                </div>
                <div className="hidden h-11 w-11 items-center justify-center border border-[#352020] text-[#c4c4c4] transition-colors group-hover:border-crimson group-hover:bg-blood group-hover:text-white md:flex md:self-center">
                  <ArrowUpRight size={18} strokeWidth={1.6} aria-hidden="true" />
                </div>
              </Link>
            ))}

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/writeups" className="btn btn--outline">
                Browse all writeups
                <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
              </Link>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#7f7f7f]">
                {writeups.length} published {writeups.length === 1 ? "entry" : "entries"}
              </p>
            </div>
          </div>

        </Reveal>
      </div>
    </section>
  );
}
