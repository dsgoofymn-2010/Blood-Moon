import "server-only";
import { plannedEventsSnapshot, type PlannedEvent } from "@/data/events";
import { team } from "@/data/team";
import {
  CTFTIME_CACHE_SECONDS,
  CTFTIME_REQUEST_TIMEOUT_MS,
  CTFTIME_USER_AGENT,
} from "@/lib/ctftime";

export interface CTFtimePlannedLive {
  ok: true;
  source: "live";
  events: PlannedEvent[];
  fetchedAt: string;
  profileUrl: string;
  cacheSeconds: number;
}

export interface CTFtimePlannedFallback {
  ok: false;
  source: "snapshot";
  events: PlannedEvent[];
  snapshotUpdated: string;
  reason: string;
  profileUrl: string;
  cacheSeconds: number;
}

export type CTFtimePlannedResult = CTFtimePlannedLive | CTFtimePlannedFallback;

export interface PlannedSchedule {
  events: PlannedEvent[];
  next: PlannedEvent | null;
  rest: PlannedEvent[];
  remainingMs: number;
}

export interface CTFtimePlannedParse {
  valid: boolean;
  events: PlannedEvent[];
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  middot: "·",
  copy: "©",
  reg: "®",
  trade: "™",
  euro: "€",
};

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, entity: string) => {
    if (entity.startsWith("#")) {
      const hexadecimal = entity[1]?.toLowerCase() === "x";
      const codePoint = Number.parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
      if (Number.isFinite(codePoint) && codePoint > 0 && codePoint <= 0x10ffff) {
        try {
          return String.fromCodePoint(codePoint);
        } catch {
          return match;
        }
      }
      return match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function cleanText(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * CTFtime renders anonymous profile dates in UTC, for example
 * "Dec. 29, 2026, noon" or "Dec. 26, 2026, 5 a.m.".
 */
export function parseCTFtimeProfileDate(value: string): string | null {
  const match = /^([A-Za-z]{3,9})\.?\s+(\d{1,2}),\s*(\d{4}),\s*(.+)$/.exec(value.trim());
  if (!match) return null;

  const month = MONTHS[match[1].slice(0, 3).toLowerCase()];
  if (month === undefined) return null;

  const day = Number(match[2]);
  const year = Number(match[3]);
  const timeText = match[4].toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();

  let hour: number;
  let minute = 0;

  if (timeText === "noon") {
    hour = 12;
  } else if (timeText === "midnight") {
    hour = 0;
  } else {
    const timeMatch = /^(\d{1,2})(?::(\d{2}))?\s*([ap])m$/.exec(timeText);
    if (!timeMatch) return null;
    const hour12 = Number(timeMatch[1]);
    minute = timeMatch[2] ? Number(timeMatch[2]) : 0;
    if (hour12 < 1 || hour12 > 12 || minute > 59) return null;
    hour = hour12 % 12;
    if (timeMatch[3] === "p") hour += 12;
  }

  const date = new Date(Date.UTC(year, month, day, hour, minute, 0));
  if (Number.isNaN(date.getTime())) return null;
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) {
    return null;
  }
  return date.toISOString();
}

function parseEventLink(href: string): { eventId: number; url: string } | null {
  try {
    const parsed = new URL(href, "https://ctftime.org");
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (parsed.hostname !== "ctftime.org" && parsed.hostname !== "www.ctftime.org") return null;
    const match = /^\/event\/(\d+)\/?$/.exec(parsed.pathname);
    if (!match) return null;
    const eventId = Number(match[1]);
    if (!Number.isSafeInteger(eventId) || eventId <= 0) return null;
    return { eventId, url: `https://ctftime.org/event/${eventId}` };
  } catch {
    return null;
  }
}

/**
 * Reads the "Plan to participate in CTF events" table from the public
 * CTFtime team profile HTML. A heading and table with no event rows is a
 * valid empty list; missing or malformed event rows invalidate the parse so
 * the caller can fall back to the verified snapshot.
 */
export function parseCTFtimePlannedEvents(html: string): CTFtimePlannedParse {
  const heading = /<h3[^>]*>\s*Plan to participate in CTF events\s*<\/h3>/i.exec(html);
  if (!heading) return { valid: false, events: [] };

  const afterHeading = html.slice(heading.index + heading[0].length);
  const table = /<table[^>]*>([\s\S]*?)<\/table>/i.exec(afterHeading);
  if (!table) return { valid: false, events: [] };

  const events: PlannedEvent[] = [];
  const seen = new Set<number>();
  let valid = true;

  for (const row of table[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cell[1]);
    if (cells.length < 2) continue;

    const link = /<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i.exec(cells[0]);
    if (!link) continue;

    const eventLink = parseEventLink(decodeHtmlEntities(link[1]).trim());
    const name = cleanText(link[2]);
    const startsAt = parseCTFtimeProfileDate(cleanText(cells[1]));

    if (!eventLink || !name || !startsAt || seen.has(eventLink.eventId)) {
      valid = false;
      continue;
    }

    seen.add(eventLink.eventId);
    events.push({ eventId: eventLink.eventId, name, startsAt, url: eventLink.url });
  }

  return { valid, events };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readIsoTimestamp(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

async function resolveEventStart(event: PlannedEvent): Promise<PlannedEvent> {
  try {
    const response = await fetch(`https://ctftime.org/api/v1/events/${event.eventId}/`, {
      headers: {
        Accept: "application/json",
        "User-Agent": CTFTIME_USER_AGENT,
      },
      signal: AbortSignal.timeout(CTFTIME_REQUEST_TIMEOUT_MS),
      next: {
        revalidate: CTFTIME_CACHE_SECONDS,
        tags: ["ctftime-events", `ctftime-event-${event.eventId}`],
      },
    });
    if (!response.ok) return event;

    const payload: unknown = await response.json();
    if (!isRecord(payload) || payload.id !== event.eventId) return event;

    const startsAt = readIsoTimestamp(payload.start);
    return startsAt ? { ...event, startsAt } : event;
  } catch {
    return event;
  }
}

function sortPlannedEvents(events: PlannedEvent[]): PlannedEvent[] {
  return [...events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

function snapshotFallback(reason: string): CTFtimePlannedFallback {
  return {
    ok: false,
    source: "snapshot",
    events: sortPlannedEvents(plannedEventsSnapshot),
    snapshotUpdated: team.ctftime.snapshotUpdated,
    reason,
    profileUrl: team.ctftime.profileUrl,
    cacheSeconds: CTFTIME_CACHE_SECONDS,
  };
}

/**
 * Reads planned competitions directly from the CTFtime team profile page.
 * Successful responses are cached for six hours, matching the team API
 * integration. On failure the verified snapshot in data/events.ts is used.
 */
export async function getCTFtimePlannedEvents(): Promise<CTFtimePlannedResult> {
  try {
    const response = await fetch(team.ctftime.profileUrl, {
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": CTFTIME_USER_AGENT,
      },
      signal: AbortSignal.timeout(CTFTIME_REQUEST_TIMEOUT_MS),
      next: {
        revalidate: CTFTIME_CACHE_SECONDS,
        tags: ["ctftime-profile", "ctftime-planned"],
      },
    });

    if (!response.ok) {
      return snapshotFallback(`CTFtime profile responded with HTTP ${response.status}.`);
    }

    const html = await response.text();
    const parsed = parseCTFtimePlannedEvents(html);
    if (!parsed.valid) {
      return snapshotFallback("CTFtime profile returned an unexpected layout.");
    }

    const events = await Promise.all(parsed.events.map(resolveEventStart));
    return {
      ok: true,
      source: "live",
      events: sortPlannedEvents(events),
      fetchedAt: new Date().toISOString(),
      profileUrl: team.ctftime.profileUrl,
      cacheSeconds: CTFTIME_CACHE_SECONDS,
    };
  } catch (error) {
    const isTimeout =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return snapshotFallback(
      isTimeout
        ? "CTFtime profile request timed out."
        : "CTFtime profile could not be reached.",
    );
  }
}

export function buildPlannedSchedule(
  events: PlannedEvent[],
  now: number = Date.now(),
): PlannedSchedule {
  const upcoming = events
    .filter((event) => Date.parse(event.startsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const next = upcoming[0] ?? null;
  return {
    events: upcoming,
    next,
    rest: upcoming.slice(1),
    remainingMs: next ? Math.max(0, Date.parse(next.startsAt) - now) : 0,
  };
}
