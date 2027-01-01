import { ArrowUpRight } from "lucide-react";
import type { Member } from "@/data/members";
import type { SiteContent } from "@/lib/site";
import type { TeamEvent } from "@/lib/team-events";
import { formatInteger } from "@/lib/utils";

export function getPlayerRecord(
  player: Member,
  events: TeamEvent[],
  participation: SiteContent["participation"],
) {
  const entries = events
    .filter(event => participation[event.url]?.players.includes(player.slug))
    .map(event => {
      const scores = participation[event.url].points;
      const points = scores && Object.hasOwn(scores, player.slug) ? scores[player.slug] : null;
      return { ...event, points };
    });
  const scores = entries.flatMap(entry => entry.points === null ? [] : [entry.points]);
  const total = scores.length ? scores.reduce((sum, score) => sum + score, 0) : null;
  return { entries, total };
}

export function PlayerLinks({ player }: { player: Member }) {
  const profiles = [
    { name: "CTFtime", href: player.profileUrl },
    { name: "TryHackMe", href: player.tryhackme },
    { name: "LinkedIn", href: player.linkedin },
    { name: "GitHub", href: player.github },
    { name: "Website", href: player.website },
  ];
  return (
    <div className="profile-links">
      {profiles.map(({ name, href }) => href && (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer">
          {name} <ArrowUpRight size={15} aria-hidden />
        </a>
      ))}
    </div>
  );
}

export function PlayerHistory({ record }: { record: ReturnType<typeof getPlayerRecord> }) {
  const { entries, total } = record;
  return (
    <div className="player-history">
      <div className="history-heading">
        <h2>CTF participation</h2>
        {entries.length > 0 && (
          <strong>
            {entries.length} {entries.length === 1 ? "CTF" : "CTFs"}
            {total !== null && ` · ${formatInteger(total)} total pts`}
          </strong>
        )}
      </div>
      {!entries.length && <p>No CTFs recorded yet.</p>}
      {(["Upcoming", "Recent competitions"] as const).map(group => {
        const matches = entries.filter(entry => entry.group === group);
        if (!matches.length) return null;
        return (
          <div className="history-group" key={group}>
            <h3>{group}</h3>
            <ul>
              {matches.map(entry => (
                <li key={entry.url}>
                  <a href={entry.url} target="_blank" rel="noopener noreferrer">
                    {entry.name} <ArrowUpRight size={14} aria-hidden />
                    <small>{entry.detail}</small>
                  </a>
                  {entry.points === null
                    ? <span>Pending</span>
                    : <strong>{formatInteger(entry.points)} pts</strong>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
