"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
    <section id="upcoming" className="border-t border-line bg-panel" aria-labelledby="upcoming-heading">
      <Reveal className="container-shell calendar">
        <div>
          <SectionLabel index="06" label={event.status === "planned" ? "Planned competition" : "Next competition"} />
          <h2 id="upcoming-heading">
            <a href={event.url} target="_blank" rel="noopener noreferrer">
              {event.name}
              <ArrowUpRight aria-hidden />
            </a>
          </h2>
          <p><time dateTime={event.startsAt}>{event.dateLabel} &middot; {event.timeLabel}</time></p>
        </div>
        <div role="timer" aria-label={accessibleSummary} className="countdown">
          {units.map(unit => (
            <span key={unit.label}><b>{unit.value}</b>{unit.label}</span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
