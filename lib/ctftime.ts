import "server-only";
import { team } from "@/data/team";

export const CTFTIME_TEAM_ID = 436089;
export const CTFTIME_CACHE_SECONDS = 6 * 60 * 60;
export const CTFTIME_REQUEST_TIMEOUT_MS = 6000;
export const CTFTIME_USER_AGENT = "Bl0odM0onSite/1.0 (https://ctftime.org/team/436089)";

export interface RatingYear {
  year: string;
  countryPlace: number | null;
  globalPlace: number | null;
}

export interface CTFtimeTeam {
  id: number;
  name: string;
  primaryAlias: string | null;
  country: string;
  aliases: string[];
  logoUrl: string | null;
  ratings: RatingYear[];
}

export interface CTFtimeLiveSuccess {
  ok: true;
  source: "live";
  team: CTFtimeTeam;
  recordYear: number;
  fetchedAt: string;
  endpoint: string;
  cacheSeconds: number;
}

export interface CTFtimeFallback {
  ok: false;
  source: "snapshot";
  team: null;
  recordYear: number;
  snapshotUpdated: string;
  reason: string;
  endpoint: string;
}

export type CTFtimeResult = CTFtimeLiveSuccess | CTFtimeFallback;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readOptionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function readPositiveInt(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.round(value)
    : null;
}

function parseRatings(value: unknown): RatingYear[] {
  if (!isRecord(value)) return [];
  return Object.entries(value)
    .map(([year, entry]) => {
      if (!/^\d{4}$/.test(year) || !isRecord(entry)) return null;
      const countryPlace = readPositiveInt(entry.country_place);
      const globalPlace = readPositiveInt(entry.global_place ?? entry.place);
      return { year, countryPlace, globalPlace };
    })
    .filter((entry): entry is RatingYear => entry !== null)
    .sort((a, b) => Number(b.year) - Number(a.year));
}

export function validateCTFtimeTeam(payload: unknown): CTFtimeTeam | null {
  if (!isRecord(payload)) return null;
  if (payload.id !== CTFTIME_TEAM_ID) return null;

  const name = readOptionalString(payload.name);
  const primaryAlias = readOptionalString(payload.primary_alias);
  const country = readOptionalString(payload.country);
  if (!name || !country) return null;

  const aliases = Array.isArray(payload.aliases)
    ? payload.aliases.filter((alias): alias is string => typeof alias === "string").slice(0, 12)
    : [];

  return {
    id: CTFTIME_TEAM_ID,
    name,
    primaryAlias,
    country,
    aliases,
    logoUrl: readOptionalString(payload.logo),
    ratings: parseRatings(payload.rating),
  };
}

function snapshotFallback(reason: string): CTFtimeFallback {
  return {
    ok: false,
    source: "snapshot",
    team: null,
    recordYear: team.ctftime.recordYear,
    snapshotUpdated: team.ctftime.snapshotUpdated,
    reason,
    endpoint: team.ctftime.apiUrl,
  };
}

/**
 * Server-side CTFtime integration.
 *
 * The public team endpoint is intentionally narrow: it does not provide a
 * complete competition history or a member roster. We display only fields the
 * endpoint actually returns, and use the supplied 2026 record for everything
 * else. Successful responses are cached for roughly six hours.
 */
export async function getCTFtimeTeam(): Promise<CTFtimeResult> {
  try {
    const response = await fetch(team.ctftime.apiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": CTFTIME_USER_AGENT,
      },
      signal: AbortSignal.timeout(CTFTIME_REQUEST_TIMEOUT_MS),
      next: { revalidate: CTFTIME_CACHE_SECONDS, tags: ["ctftime-team"] },
    });

    if (!response.ok) {
      return snapshotFallback(`CTFtime responded with HTTP ${response.status}.`);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      return snapshotFallback("CTFtime returned an unreadable response.");
    }

    const validated = validateCTFtimeTeam(payload);
    if (!validated) {
      return snapshotFallback("CTFtime response failed validation.");
    }

    return {
      ok: true,
      source: "live",
      team: validated,
      recordYear: team.ctftime.recordYear,
      fetchedAt: new Date().toISOString(),
      endpoint: team.ctftime.apiUrl,
      cacheSeconds: CTFTIME_CACHE_SECONDS,
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === "TimeoutError";
    return snapshotFallback(
      isTimeout ? "CTFtime request timed out." : "CTFtime could not be reached.",
    );
  }
}

export function getVerifiedPlacements(
  result: CTFtimeResult,
  year: number,
): { countryPlace: number | null; globalPlace: number | null; ratingYear: string } {
  if (!result.ok) {
    return { countryPlace: null, globalPlace: null, ratingYear: String(year) };
  }
  const rating = result.team.ratings.find((entry) => entry.year === String(year));
  return {
    countryPlace: rating?.countryPlace ?? null,
    globalPlace: rating?.globalPlace ?? null,
    ratingYear: String(year),
  };
}
