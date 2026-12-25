export interface PlannedEvent {
  eventId: number;
  name: string;
  /** ISO 8601 timestamp with offset, sourced from CTFtime. */
  startsAt: string;
  /** Public CTFtime event page. */
  url: string;
}

/**
 * Verified copy of the "Plan to participate in CTF events" table on
 * https://ctftime.org/team/436089, taken 25 December 2026.
 * Shown only when the live CTFtime profile cannot be reached.
 */
export const plannedEventsSnapshot: PlannedEvent[] = [
  {
    eventId: 3429,
    name: "idktheCTF 2026 [$40,000 in prizes!]",
    startsAt: "2026-12-26T01:00:00+00:00",
    url: "https://ctftime.org/event/3429",
  },
  {
    eventId: 3548,
    name: "BYPASS CTF 2026–27 Qualifiers",
    startsAt: "2026-12-26T05:00:00+00:00",
    url: "https://ctftime.org/event/3548",
  },
  {
    eventId: 3516,
    name: "pothloe CTF 2026",
    startsAt: "2026-12-27T20:00:00+00:00",
    url: "https://ctftime.org/event/3516",
  },
  {
    eventId: 3511,
    name: "THE FINAL EXPLOIT CTF 2026- QUALIFIERS $5M in prizes",
    startsAt: "2026-12-29T12:00:00+00:00",
    url: "https://ctftime.org/event/3511",
  },
];
