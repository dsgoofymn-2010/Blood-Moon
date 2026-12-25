"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { padTwo } from "@/lib/utils";

interface PlannedCountdownProps {
  startsAt: string;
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

export function PlannedCountdown({ startsAt, initialRemainingMs }: PlannedCountdownProps) {
  const router = useRouter();
  const startMs = useMemo(() => new Date(startsAt).getTime(), [startsAt]);
  const [remaining, setRemaining] = useState(() => Math.max(0, initialRemainingMs));
  const [expired, setExpired] = useState(initialRemainingMs <= 0);

  useEffect(() => {
    if (expired) {
      const refresh = window.setTimeout(() => router.refresh(), 1200);
      return () => window.clearTimeout(refresh);
    }

    const tick = () => {
      const next = startMs - Date.now();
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
  }, [expired, router, startMs]);

  if (expired) {
    return (
      <p className="mono-label" role="status">
        Starting now. Updating the schedule...
      </p>
    );
  }

  const parts = splitRemaining(remaining);
  const units = [
    { label: "Days", value: padTwo(parts.days) },
    { label: "Hours", value: padTwo(parts.hours) },
    { label: "Minutes", value: padTwo(parts.minutes) },
    { label: "Seconds", value: padTwo(parts.seconds) },
  ];

  return (
    <div>
      <p className="mono-label">Starts in</p>
      <div
        role="timer"
        aria-label={`${parts.days} days, ${parts.hours} hours, ${parts.minutes} minutes until the competition starts.`}
        className="mt-3 flex items-end gap-4 sm:gap-6"
      >
        {units.map((unit) => (
          <span key={unit.label} className="flex flex-col gap-1.5">
            <b className="font-display text-[clamp(2.65rem,4.2vw,4.1rem)] font-normal leading-[0.85] tracking-[0.01em] text-white tabular-nums">
              {unit.value}
            </b>
            <span className="font-mono text-[0.58rem] font-medium uppercase tracking-[0.16em] text-[#9a9a9a]">
              {unit.label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
