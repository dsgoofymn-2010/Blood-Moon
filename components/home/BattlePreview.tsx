import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { Competition } from "@/data/competitions";
import { formatInteger } from "@/lib/utils";

export function BattlePreview({ competitions }: { competitions: Competition[] }) {
  const best = [...competitions].sort((a, b) => a.rank - b.rank).slice(0, 3);
  return (
    <section id="achievements" aria-labelledby="results-title" className="section-pad bg-panel">
      <Reveal className="container-shell">
        <SectionLabel label="Achievements" aside="Best placements" />
        <div className="section-heading">
          <h2 id="results-title" className="section-title">Battle record</h2>
          <Link href="/achievements" className="btn btn--outline">
            All results <ArrowUpRight size={17} aria-hidden />
          </Link>
        </div>
        {!best.length && <p>Competition results will appear here.</p>}
        <ol className="results">
          {best.map((event) => (
            <li key={event.id}>
              <a href={event.url} target="_blank" rel="noopener noreferrer">
                <span>#{event.rank}</span>
                <strong>{event.name}</strong>
                <small>{formatInteger(event.points)} pts</small>
                <ArrowUpRight aria-hidden />
                <span className="sr-only">Open on CTFtime in a new tab</span>
              </a>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
