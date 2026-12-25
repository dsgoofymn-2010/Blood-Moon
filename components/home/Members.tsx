import { SmartLink } from "@/components/ui/SmartLink";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { members } from "@/data/members";

export function Members() {
  const players = members.map((member) => ({
    username: member.username,
    name: member.name ?? "",
    field: member.specialization ?? "",
  }));
  return (
    <section id="members" className="section-pad">
      <Reveal className="container-shell">
        <SectionLabel index="01" label="Players" aside={`${players.length} players`} />
        <div className="section-heading">
          <h2 className="section-title">The roster</h2>
        </div>
        <ul className="player-list">
          {players.map(player => (
            <li key={player.username}>
              <SmartLink href={`/members/${player.username}`}>
                <span>
                  <strong>{player.name || player.username}</strong>
                  {player.name && <small>@{player.username}</small>}
                </span>
                {player.field && <span className="player-field">{player.field}</span>}
                <ArrowUpRight size={18} aria-hidden />
              </SmartLink>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
