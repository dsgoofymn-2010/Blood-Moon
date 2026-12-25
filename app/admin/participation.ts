import "server-only";
import { getCTFtimePlannedEvents } from "@/lib/ctftime-profile";
import type { SiteContent } from "@/lib/site";
import { listTeamEvents } from "@/lib/team-events";

export async function getTeamEvents(site: SiteContent) {
  const schedule = await getCTFtimePlannedEvents();
  return listTeamEvents(site, schedule.events);
}

export async function updateParticipation(site: SiteContent, form: FormData) {
  const mode = form.get("mode");
  const original = form.get("original");
  const selected = new Set(form.getAll("selection").map(String));
  const players = new Set(site.players.map(player => player.slug));
  const events = await getTeamEvents(site);
  const urls = new Set(events.map(event => event.url));
  const stale = "The roster or schedule changed. Reload to see the latest list.";
  if (typeof original !== "string") return stale;
  if (mode === "event") {
    if (!urls.has(original) || [...selected].some(slug => !players.has(slug))) return stale;
  } else if (mode === "player") {
    if (!players.has(original) || [...selected].some(url => !urls.has(url))) return stale;
  } else return "Select a player or competition.";

  // Both editors update the same player/event pairs. Other players' scores stay intact.
  for (const event of events) {
    if (mode === "event" && event.url !== original) continue;
    const previous = site.participation[event.url];
    const roster = new Set(previous?.players);
    if (mode === "player" && !roster.has(original) && !selected.has(event.url)) continue;
    const points = { ...previous?.points };
    for (const slug of mode === "player" ? [original] : players) {
      const choice = mode === "player" ? event.url : slug;
      if (!selected.has(choice)) {
        roster.delete(slug);
        delete points[slug];
        continue;
      }
      roster.add(slug);
      const value = form.get(`points:${choice}`);
      if (value === null) continue;
      const score = String(value).trim();
      if (!score) delete points[slug];
      else if (/^\d{1,10}(\.\d{1,3})?$/.test(score)) points[slug] = Number(score);
      else return "Enter zero or a positive score with up to three decimal places.";
    }
    site.participation[event.url] = {
      name: event.name, startsAt: event.startsAt, players: [...roster], points,
    };
  }
}
