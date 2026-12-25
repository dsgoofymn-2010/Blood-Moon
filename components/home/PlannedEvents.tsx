import { ArrowUpRight, ExternalLink } from "lucide-react";
import { PlannedCountdown } from "@/components/home/PlannedCountdown";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { team } from "@/data/team";
import { buildPlannedSchedule, getCTFtimePlannedEvents } from "@/lib/ctftime-profile";
import {
  cn,
  formatIndex,
  formatLongDate,
  formatPlannedDate,
  formatPlannedTime,
} from "@/lib/utils";

export async function PlannedEvents() {
  const result = await getCTFtimePlannedEvents();
  const { events, next, rest, remainingMs } = buildPlannedSchedule(result.events);
  const live = result.source === "live";

  return (
    <section
      id="upcoming"
      aria-labelledby="planned-heading"
      className="section-pad relative overflow-hidden border-t border-line bg-panel"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-[26rem] w-[26rem] rounded-full bg-blood/[0.06] blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute right-0 top-0 h-72 w-72 opacity-20 [mask-image:linear-gradient(to_bottom_left,black,transparent)]"
      />

      <div className="container-shell relative">
        <Reveal>
          <SectionLabel
            index="06"
            label="Planned competitions"
            aside={`CTFtime / Team ${team.ctftime.teamId}`}
          />
        </Reveal>

        <div className="mt-9 grid gap-7 lg:grid-cols-12 lg:items-end lg:gap-8">
          <Reveal className="lg:col-span-7">
            <h2 id="planned-heading" className="section-title">
              The Calendar<span className="text-crimson">.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[31rem] text-[0.98rem] leading-[1.8] text-[#ababab] lg:ml-auto">
              The competitions listed as planned on our CTFtime team profile, with every time shown
              in IST. Each entry opens its CTFtime event page.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 lg:justify-end">
              <span className="inline-flex items-center gap-2 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-[#c4c4c4]">
                <span
                  className={cn(
                    "relative inline-flex h-1.5 w-1.5",
                    live ? "bg-crimson" : "bg-[#777]",
                  )}
                  aria-hidden="true"
                >
                  {live ? (
                    <span className="absolute inset-0 animate-ping bg-crimson/60 motion-reduce:animate-none" />
                  ) : null}
                </span>
                {live ? "Live from CTFtime" : "Cached CTFtime snapshot"}
              </span>
              <a
                href={team.ctftime.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-arrow"
              >
                Team profile <ExternalLink size={13} strokeWidth={1.7} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </Reveal>
        </div>

        {!live ? (
          <Reveal delay={0.1} className="mt-8 border border-[#332020] bg-[#0b0606] px-4 py-3.5 sm:px-5">
            <p className="text-[0.84rem] leading-[1.7] text-[#bdb6b6]">
              CTFtime could not be reached just now. Showing the last saved list from{" "}
              {formatLongDate(result.snapshotUpdated)}. Open the{" "}
              <a
                href={team.ctftime.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-crimson underline-offset-4 transition-colors hover:text-crimson"
              >
                CTFtime team profile
              </a>{" "}
              for the current schedule.
            </p>
          </Reveal>
        ) : null}

        {next ? (
          <div className="mt-10 grid gap-4 lg:mt-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <article className="relative flex h-full flex-col overflow-hidden border border-[#3b1d1d] bg-[#070404] p-6 sm:p-8 lg:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blood/15 blur-[80px]"
                />
                <div className="relative flex items-center justify-between gap-4">
                  <span className="eyebrow eyebrow--plain text-[#d7b0b0]">Next up</span>
                  <span className="text-right font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em] text-[#858585]">
                    {formatIndex(events.length)} listed as planned
                  </span>
                </div>

                <h3 className="relative mt-6 max-w-[42rem] font-sans text-[clamp(1.9rem,3.4vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
                  <a
                    href={next.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-crimson"
                  >
                    {next.name}
                    <span className="sr-only"> (opens on CTFtime in a new tab)</span>
                  </a>
                </h3>

                <p className="relative mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.13em] text-[#b7b2ae]">
                  <time dateTime={next.startsAt}>{formatPlannedDate(next.startsAt)}</time>
                  <span aria-hidden="true" className="text-[#6b4a4a]">
                    /
                  </span>
                  <span>{formatPlannedTime(next.startsAt)}</span>
                </p>

                <div className="relative mt-8 flex flex-1 flex-col justify-end gap-7 border-t border-[#2a1818] pt-7 sm:flex-row sm:items-end sm:justify-between lg:flex-col lg:items-start lg:justify-start xl:flex-row xl:items-end xl:justify-between">
                  <PlannedCountdown
                    key={next.eventId}
                    startsAt={next.startsAt}
                    initialRemainingMs={remainingMs}
                  />
                  <a
                    href={next.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--primary w-full sm:w-auto"
                  >
                    Event on CTFtime{" "}
                    <ArrowUpRight size={17} strokeWidth={1.8} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </div>
              </article>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-5">
              <div className="flex h-full flex-col border border-line bg-[#050505] p-6 sm:p-7">
                {rest.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between gap-4">
                      <p className="mono-label">Also planned</p>
                      <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-[#7f7f7f]">
                        {formatIndex(rest.length)} more
                      </span>
                    </div>
                    <ol className="mt-6 divide-y divide-[#1d1d1d] border-t border-[#1d1d1d]">
                      {rest.map((event, index) => (
                        <li key={event.eventId}>
                          <a
                            href={event.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-start gap-3 py-4"
                          >
                            <span
                              className="pt-0.5 font-mono text-[0.62rem] font-medium tracking-[0.12em] text-[#777]"
                              aria-hidden="true"
                            >
                              {formatIndex(index + 2)}
                            </span>
                            <span className="min-w-0">
                              <span className="block font-sans text-[1rem] font-medium leading-snug tracking-[-0.015em] text-[#e6e6e6] transition-colors group-hover:text-crimson">
                                {event.name}
                              </span>
                              <time
                                dateTime={event.startsAt}
                                className="mt-1.5 block font-mono text-[0.62rem] uppercase tracking-[0.11em] text-[#8f8f8f]"
                              >
                                <span className="block whitespace-nowrap sm:inline">
                                  {formatPlannedDate(event.startsAt)}
                                </span>
                                <span aria-hidden="true" className="hidden sm:inline">
                                  {" "}
                                  ·{" "}
                                </span>
                                <span className="block whitespace-nowrap sm:inline">
                                  {formatPlannedTime(event.startsAt)}
                                </span>
                              </time>
                              <span className="sr-only">
                                {" "}
                                (opens on CTFtime in a new tab)
                              </span>
                            </span>
                            <ArrowUpRight
                              size={17}
                              strokeWidth={1.7}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-[#6f6f6f] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-crimson"
                            />
                          </a>
                        </li>
                      ))}
                    </ol>
                    <div className="mt-auto pt-6">
                      <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#1d1d1d] pt-4 font-mono text-[0.58rem] font-medium uppercase tracking-[0.14em] text-[#777]">
                        <span>{live ? "Live from CTFtime" : "Saved CTFtime snapshot"}</span>
                        <span>ctftime.org/team/{team.ctftime.teamId}</span>
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mono-label">More to come</p>
                    <p className="mt-4 max-w-[24rem] text-[0.95rem] leading-[1.75] text-[#ababab]">
                      No other competitions are currently listed as planned. New entries appear here
                      as soon as they are added on CTFtime.
                    </p>
                    <a
                      href={team.ctftime.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline mt-6 w-full self-start sm:w-auto"
                    >
                      Open CTFtime profile{" "}
                      <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        ) : (
          <Reveal className="mt-10 border border-line bg-[#050505] p-6 sm:mt-12 sm:p-8">
            <p className="mono-label">Nothing scheduled</p>
            <p className="mt-4 max-w-[42rem] text-[0.98rem] leading-[1.8] text-[#ababab]">
              No upcoming competitions are currently listed as planned on our CTFtime team profile.
              Check the profile directly for the latest schedule.
            </p>
            <a
              href={team.ctftime.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline mt-6"
            >
              Open CTFtime profile <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}
