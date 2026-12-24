import { ArrowUpRight, ExternalLink } from "lucide-react";
import { team } from "@/data/team";
import {
  getVerifiedPlacements,
  type CTFtimeResult,
} from "@/lib/ctftime";
import { formatLongDate } from "@/lib/utils";

interface CTFtimePanelProps {
  result: CTFtimeResult;
}

export function CTFtimePanel({ result }: CTFtimePanelProps) {
  const live = result.ok;
  const placements = live ? getVerifiedPlacements(result, result.recordYear) : null;

  let fetchedLabel = "";
  if (live) {
    const date = new Date(result.fetchedAt);
    fetchedLabel = Number.isNaN(date.getTime())
      ? "Recently"
      : new Intl.DateTimeFormat("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
          timeZoneName: "short",
        }).format(date);
  }

  return (
    <aside
      className="relative flex h-full flex-col overflow-hidden border border-[#2b1616] bg-[#070404]"
      aria-label="CTFtime profile integration"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-blood/15 blur-[70px]"
      />
      <div className="relative flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4">
          <span className="eyebrow eyebrow--plain text-[#c9a3a3]">CTFtime / Profile</span>
          <span className="inline-flex items-center gap-2 font-mono text-[0.6rem] font-medium uppercase tracking-[0.16em] text-[#c7c7c7]">
            <span
              className={`relative inline-flex h-2 w-2 ${live ? "bg-crimson" : "bg-[#777]"}`}
              aria-hidden="true"
            >
              {live ? (
                <span className="absolute inset-0 animate-ping bg-crimson/60 motion-reduce:animate-none" />
              ) : null}
            </span>
            {live ? "Live" : "Snapshot"}
          </span>
        </div>

        {live ? (
          <>
            <p className="mono-label mt-7">Team on CTFtime</p>
            <p className="mt-2 font-display text-[2.6rem] leading-[0.9] tracking-[0.015em] text-ink">
              {result.team.name}
            </p>
            <p className="mt-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-smoke">
              Alias / {result.team.primaryAlias ?? team.name}
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-6">
              <div>
                <dt className="field-label">Country</dt>
                <dd className="font-mono text-sm text-ink">
                  {result.team.country === "IN" ? "India (IN)" : result.team.country}
                </dd>
              </div>
              <div>
                <dt className="field-label">Team ID</dt>
                <dd className="font-mono text-sm text-ink">{result.team.id}</dd>
              </div>
              <div>
                <dt className="field-label">{placements?.ratingYear} country place</dt>
                <dd className="font-display text-3xl leading-none text-ink">
                  {placements?.countryPlace ? `#${placements.countryPlace}` : "Not listed"}
                </dd>
              </div>
              <div>
                <dt className="field-label">Fetched</dt>
                <dd className="font-mono text-[0.72rem] leading-relaxed text-[#c8c8c8]">
                  {fetchedLabel}
                </dd>
              </div>
            </dl>

            <p className="mt-6 border-t border-line pt-5 text-[0.8rem] leading-[1.75] text-[#8f8f8f]">
              These fields come directly from the public CTFtime team endpoint and are cached for up
              to six hours. The endpoint does not return event history or a global rank.
            </p>
          </>
        ) : (
          <>
            <p className="mono-label mt-7">Saved team snapshot</p>
            <p className="mt-2 font-display text-[2.6rem] leading-[0.9] tracking-[0.015em] text-ink">
              {team.alias}
            </p>
            <p className="mt-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-smoke">
              Alias / {team.name}
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-line pt-6">
              <div>
                <dt className="field-label">Team ID</dt>
                <dd className="font-mono text-sm text-ink">{team.ctftime.teamId}</dd>
              </div>
              <div>
                <dt className="field-label">Record year</dt>
                <dd className="font-mono text-sm text-ink">{team.ctftime.recordYear}</dd>
              </div>
              <div>
                <dt className="field-label">Snapshot date</dt>
                <dd className="font-mono text-sm text-ink">
                  {formatLongDate(team.ctftime.snapshotUpdated)}
                </dd>
              </div>
              <div>
                <dt className="field-label">Live fields</dt>
                <dd className="font-mono text-sm text-[#bdbdbd]">Unavailable</dd>
              </div>
            </dl>

            <p className="mt-6 border-t border-line pt-5 text-[0.8rem] leading-[1.75] text-[#8f8f8f]">
              The public CTFtime profile could not be reached just now, so live fields are hidden and
              the verified snapshot is shown instead. The 2026 record below stays available.
            </p>
          </>
        )}

        <div className="mt-auto pt-7">
          <a
            href={team.ctftime.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--outline w-full"
          >
            View CTFtime profile
            <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <p className="mt-4 flex items-center justify-between font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#7e7e7e]">
            <span>ctftime.org/team/{team.ctftime.teamId}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </p>
        </div>
      </div>
    </aside>
  );
}
