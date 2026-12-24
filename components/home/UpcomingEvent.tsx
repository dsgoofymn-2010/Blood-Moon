import { UpcomingCountdown } from "@/components/home/UpcomingCountdown";
import { getNextUpcomingEvent } from "@/data/events";

/**
 * Planned events only. Returns nothing once the event start time has passed,
 * so the section is removed from the homepage automatically.
 */
export function UpcomingEvent() {
  const next = getNextUpcomingEvent();
  if (!next) return null;

  return <UpcomingCountdown event={next.event} initialRemainingMs={next.remainingMs} />;
}
