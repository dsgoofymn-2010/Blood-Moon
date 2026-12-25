import { ArrowUpRight, ChevronDown } from "lucide-react";
import { getPlayerRecord, PlayerHistory, PlayerLinks } from "@/components/home/PlayerDetails";
import { PlayerDisclosure } from "@/components/home/PlayerDisclosure";
import { SmartLink } from "@/components/ui/SmartLink";
import { getMemberPageHref } from "@/data/members";
import { team } from "@/data/team";
import type { SiteContent } from "@/lib/site";
import { listTeamEvents } from "@/lib/team-events";
import { formatInteger } from "@/lib/utils";

export function Members({ site }: { site: SiteContent }) {
  const { players, participation } = site;
  const events = listTeamEvents(site);
  return (
    <section id="members" className="section-pad" aria-labelledby="roster-title">
      <div className="container-shell roster">
        <div className="roster-heading">
          <h2 id="roster-title" className="section-title">Players <sup>{players.length}</sup></h2>
          <a href={team.ctftime.profileUrl} className="link-arrow" target="_blank" rel="noreferrer">
            Team on CTFtime <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        <ul className="player-list">
          {players.map(player => {
            const record = getPlayerRecord(player, events, participation);
            const count = record.entries.length;
            return (
              <li key={player.slug}>
                <PlayerDisclosure>
                  <summary>
                    <span className="player-identity">
                      <strong>{player.name || player.username}</strong>
                      {player.name && <small>@{player.username}</small>}
                    </span>
                    <small>
                      {count ? (
                        <>
                          {count} {count === 1 ? "CTF" : "CTFs"}
                          {record.total !== null && ` · ${formatInteger(record.total)} pts`}
                        </>
                      ) : player.specialization || "CTFtime #" + player.profileUrl.split("/").pop()}
                    </small>
                    <ChevronDown size={20} aria-hidden />
                  </summary>
                  <div className="player-details">
                    {player.specialization && count > 0 && <p>{player.specialization}</p>}
                    {player.bio && <p>{player.bio}</p>}
                    <PlayerLinks player={player} />
                    <PlayerHistory record={record} />
                    <SmartLink href={getMemberPageHref(player)} className="link-arrow">
                      Full profile <ArrowUpRight size={16} aria-hidden />
                    </SmartLink>
                  </div>
                </PlayerDisclosure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
