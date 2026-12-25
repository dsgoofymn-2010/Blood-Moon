import "server-only";
import type { PlannedEvent } from "@/data/events";
import type { SiteContent } from "@/lib/site";
import { formatPlannedDate } from "@/lib/utils";

export interface TeamEvent {
  url: string;
  name: string;
  startsAt?: string;
  detail: string;
  group: "Upcoming" | "Recent competitions";
}

export function listTeamEvents(site: SiteContent, scheduled: PlannedEvent[] = []): TeamEvent[] {
  const recorded = new Set(site.results.map(result => result.url));
  const planned = new Map<string, { name: string; startsAt: string }>();
  // Keep assigned events editable between leaving the schedule and receiving a result.
  for (const [url, event] of Object.entries(site.participation)) {
    if (event.startsAt) planned.set(url, { name: event.name, startsAt: event.startsAt });
  }
  for (const event of scheduled) planned.set(event.url, event);

  const now = Date.now();
  const events: TeamEvent[] = [];
  for (const [url, { name, startsAt }] of planned) {
    if (recorded.has(url)) continue;
    events.push({
      url, name, startsAt,
      detail: formatPlannedDate(startsAt),
      group: Date.parse(startsAt) > now ? "Upcoming" : "Recent competitions",
    });
  }
  events.sort((a, b) => {
    if (a.group !== b.group) return a.group === "Upcoming" ? -1 : 1;
    const difference = Date.parse(a.startsAt!) - Date.parse(b.startsAt!);
    return a.group === "Upcoming" ? difference : -difference;
  });
  for (const result of [...site.results].sort((a, b) => b.year - a.year)) {
    events.push({
      url: result.url, name: result.name,
      startsAt: site.participation[result.url]?.startsAt,
      detail: `${result.year} · Team rank #${result.rank}`,
      group: "Recent competitions",
    });
  }
  return events;
}
