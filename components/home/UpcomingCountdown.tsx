"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { UpcomingEvent } from "@/data/events";
import { padTwo } from "@/lib/utils";

interface UpcomingCountdownProps {
  event: UpcomingEvent;
  initialRemainingMs: number;
}

interface RemainingParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function splitRemaining(ms: number): RemainingParts {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function UpcomingCountdown({ event, initialRemainingMs }: UpcomingCountdownProps) {
  const startsAt = useMemo(() => new Date(event.startsAt).getTime(), [event.startsAt]);
  const [remaining, setRemaining] = useState(initialRemainingMs);
  const [expired, setExpired] = useState(initialRemainingMs <= 0);

  useEffect(() => {
    if (expired) return;

    const tick = () => {
      const next = startsAt - Date.now();
      if (next <= 0) {
        setRemaining(0);
        setExpired(true);
        return;
      }
      setRemaining(next);
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [expired, startsAt]);

  if (expired) return null;

  const parts = splitRemaining(remaining);
  const units = [
    { label: "Days", value: padTwo(parts.days) },
    { label: "Hours", value: padTwo(parts.hours) },
    { label: "Minutes", value: padTwo(parts.minutes) },
    { label: "Seconds", value: padTwo(parts.seconds) },
  ];
  const accessibleSummary = `${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes until ${event.name}.`;

  return (
    <section
      id="upcoming"
      aria-labelledby="upcoming-heading"
      className="section-pad relative overflow-hidden border-t border-line bg-panel"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-1/2 hidden h-[36rem] w-[36rem] -translate-y-1/2 opacity-45 [mask-image:radial-gradient(circle_at_center,black_35%,transparent_70%)] md:block"
      >
        <div
          className="h-full w-full bg-cover bg-center"
          style={{ backgroundImage: "url(/textures/blood-moon-disc.webp)" }}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-panel via-panel/85 to-transparent"
      />

      <div className="container-shell relative">
        <Reveal>
          <SectionLabel index="06" label="Upcoming" aside="Planned event / Not a confirmation" />
        </Reveal>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow eyebrow--plain text-[#c9a3a3]">Next on the calendar</p>
              <h2
                id="upcoming-heading"
                className="mt-4 max-w-[15ch] font-display text-[clamp(3.2rem,7.1vw,6.4rem)] leading-[0.86] tracking-[0.008em] text-ink"
              >
                {event.name
                  .split(/(\d{4}–\d{2,4})/g)
                  .map((part, index) =>
                    /^\d{4}–\d{2,4}$/.test(part) ? (
                      <span key={index} className="whitespace-nowrap">
                        {part}
                      </span>
                    ) : (
                      part
                    ),
                  )}
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <dl className="mt-8 grid max-w-[34rem] grid-cols-1 gap-5 border-t border-line pt-6 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={18}
                    strokeWidth={1.6}
                    className="mt-0.5 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="field-label">Date</dt>
                    <dd className="font-sans text-[1.05rem] font-medium tracking-[-0.01em] text-ink">
                      <time dateTime={event.startsAt}>{event.dateLabel}</time>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock3
                    size={18}
                    strokeWidth={1.6}
                    className="mt-0.5 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="field-label">Start time</dt>
                    <dd className="font-sans text-[1.05rem] font-medium tracking-[-0.01em] text-ink">
                      {event.timeLabel}
                      <span className="ml-2 font-mono text-[0.65rem] font-normal uppercase tracking-[0.14em] text-smoke">
                        {event.timezone}
                      </span>
                    </dd>
                  </div>
                </div>
              </dl>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-7 max-w-[36rem] border-l-2 border-[#4a1c1c] bg-[#0a0606] py-4 pl-4 pr-5 sm:pl-5">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.62rem] font-medium uppercase tracking-[0.16em]">
                  <span className="inline-flex items-center gap-2 text-[#d2d2d2]">
                    <span className="h-1.5 w-1.5 bg-[#9a9a9a]" aria-hidden="true" />
                    Status / Planned
                  </span>
                  <span className="text-[#7e7e7e]">Not confirmed</span>
                </p>
                <p className="mt-2 text-[0.9rem] leading-[1.75] text-[#a8a8a8]">
                  {event.statusNote} The countdown is shown as a calendar reference and is removed
                  automatically once the event starts.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-7">
                <a
                  href={event.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline"
                >
                  Event page on CTFtime
                  <ExternalLink size={15} strokeWidth={1.7} aria-hidden="true" />
                  <span className="sr-only">for {event.name} (opens in a new tab)</span>
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="relative overflow-hidden border border-[#2b1616] bg-[#070404]/95 p-5 backdrop-blur-sm sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <p className="mono-label text-[#c9a3a3]">Countdown</p>
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-[#7f7f7f]">
                  {event.timeLabel}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-4 gap-2 sm:gap-3" aria-hidden="true">
                {units.map((unit) => (
                  <div
                    key={unit.label}
                    className="border border-[#241212] bg-black/70 px-1 pb-3 pt-4 text-center sm:px-2 sm:pb-4 sm:pt-5"
                  >
                    <p className="font-display text-[clamp(2.45rem,7.2vw,3.7rem)] leading-[0.85] tracking-[0.02em] text-ink tabular-nums">
                      {unit.value}
                    </p>
                    <p className="mt-2 font-mono text-[0.52rem] font-medium uppercase tracking-[0.16em] text-[#8f8f8f] sm:text-[0.58rem]">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
              <p className="sr-only" role="status" aria-live="polite">
                {accessibleSummary}
              </p>

              <div className="mt-6 flex items-start gap-3 border-t border-line pt-5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-crimson" aria-hidden="true" />
                <p className="text-[0.82rem] leading-[1.75] text-[#9d9d9d]">
                  Set in Indian Standard Time (UTC+05:30). The countdown disappears on its own at{" "}
                  {event.dateLabel}, {event.timeLabel}.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
