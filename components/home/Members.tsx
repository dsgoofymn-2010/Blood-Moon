import { ArrowUpRight, ChevronDown } from "lucide-react";
import { PlayerLinks } from "@/components/home/PlayerDetails";
import { PlayerDisclosure } from "@/components/home/PlayerDisclosure";
import { SmartLink } from "@/components/ui/SmartLink";
import { getMemberPageHref, type Member } from "@/data/members";
import { team } from "@/data/team";

export function Members({ players }: { players: Member[] }) {
  return (
    <section id="members" className="section-pad" aria-labelledby="roster-title">
      <div className="container-shell roster">
        <div className="roster-heading">
          <h2 id="roster-title" className="section-title">Members <sup>{players.length}</sup></h2>
          <a href={team.ctftime.profileUrl} className="link-arrow" target="_blank" rel="noreferrer">
            Team on CTFtime <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        <div className="roster-columns" aria-hidden="true">
          <span className="player-identity">
            <span>Username</span>
            {players.some(player => player.name) && <span>Name</span>}
          </span>
        </div>
        <ul className="player-list">
          {players.map(player => (
            <li key={player.slug}>
              <PlayerDisclosure>
                <summary>
                  <span className="player-identity">
                    <strong>{player.username}</strong>
                    {player.name && <small>{player.name}</small>}
                  </span>
                  <ChevronDown size={19} aria-hidden />
                </summary>
                <div className="player-details">
                  {player.specialization && <p>{player.specialization}</p>}
                  {player.bio && <p>{player.bio}</p>}
                  <div className="player-actions">
                    <PlayerLinks player={player} />
                    <SmartLink href={getMemberPageHref(player)} className="link-arrow">
                      Full profile <ArrowUpRight size={16} aria-hidden />
                    </SmartLink>
                  </div>
                </div>
              </PlayerDisclosure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
