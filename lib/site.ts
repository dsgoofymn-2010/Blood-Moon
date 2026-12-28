import "server-only";
import { sql, statement, storageConfigured, writeTogether } from "@/lib/storage";
import { members, type Member } from "@/data/members";
import { competitions, competitionMeta, type Competition } from "@/data/competitions";
import type { CommunityEvent } from "./events";
import { team } from "@/data/team";

export interface Participation {
  name: string;
  startsAt?: string;
  players: string[];
  // Missing scores are pending. A recorded zero is a valid contribution.
  points?: Record<string, number>;
}

export interface SiteContent {
  events: CommunityEvent[];
  players: Member[];
  results: Competition[];
  // CTFtime event URL links a planned competition to its eventual result.
  participation: Record<string, Participation>;
  updated: string;
  tagline: string;
  about: string;
  revision: number;
}

export async function getSite(): Promise<SiteContent> {
  const [row] = storageConfigured ? await sql`SELECT body FROM content WHERE id = 1` : [];
  if (row) return { events: [], participation: {}, ...JSON.parse(String(row.body)) };
  return {
    events: [],
    players: [...members],
    results: [...competitions],
    participation: {},
    updated: competitionMeta.updated,
    tagline: team.tagline,
    about: "We’re Bl0odM0on, a Capture the Flag team from India. Also known as Cyber Moon, we trade ideas and test each other’s theories until someone finds the flag.",
    revision: 0,
  };
}

export async function saveSite(site: SiteContent, approvalId?: string) {
  // Compare and publish in one statement so a stale editor cannot replace newer changes.
  const next = { ...site, revision: site.revision + 1 };
  const save = statement`
    INSERT INTO content (id, revision, body) VALUES (1, ${next.revision}, ${JSON.stringify(next)})
    ON CONFLICT(id) DO UPDATE SET revision = excluded.revision, body = excluded.body
    WHERE content.revision = ${site.revision}
    RETURNING revision
  `;
  if (!approvalId) return (await sql(save.parts, ...save.values)).length === 1;
  const approve = statement`
    UPDATE membership_requests SET status = 'approved'
    WHERE id = ${approvalId} AND status = 'pending' AND profile IS NOT NULL RETURNING id
  `;
  return writeTogether([approve, save]);
}
