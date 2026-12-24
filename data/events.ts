export type EventStatus = "planned" | "confirmed";

export interface UpcomingEvent {
  id: string;
  name: string;
  /** ISO 8601 timestamp with offset. 9:00 AM IST is UTC+05:30. */
  startsAt: string;
  dateLabel: string;
  timeLabel: string;
  timezone: string;
  url: string;
  status: EventStatus;
  statusNote: string;
}

/**
 * Planned events only. An event is shown while startsAt is in the future and
 * disappears automatically once it starts. Never record a result here.
 */
export const upcomingEvents: UpcomingEvent[] = [
  {
    id: "bypass-ctf-2026-27-qualifiers",
    name: "BYPASS CTF 2026–27 Qualifiers",
    startsAt: "2026-12-26T09:00:00+05:30",
    dateLabel: "26 December 2026",
    timeLabel: "9:00 AM IST",
    timezone: "Asia/Kolkata",
    url: "https://ctftime.org/event/3548",
    status: "planned",
    statusNote: "Listed as planned. Participation is not confirmed.",
  },
];

export interface NextUpcomingEvent {
  event: UpcomingEvent;
  remainingMs: number;
}

export function getUpcomingEvents(now: number = Date.now()): UpcomingEvent[] {
  return upcomingEvents
    .filter((event) => new Date(event.startsAt).getTime() > now)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export function getNextUpcomingEvent(now: number = Date.now()): NextUpcomingEvent | null {
  const event = getUpcomingEvents(now)[0];
  if (!event) return null;
  return {
    event,
    remainingMs: Math.max(0, new Date(event.startsAt).getTime() - now),
  };
}
