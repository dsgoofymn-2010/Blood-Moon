import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getMemberByUsername, getMemberPageHref } from "@/data/members";
import { getPlayerRecord, PlayerHistory, PlayerLinks } from "@/components/home/PlayerDetails";
import { listTeamEvents } from "@/lib/team-events";
import { getSite } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).username, robots: { index: false } };
}

export default async function MemberPage({ params }: Props) {
  const site = await getSite();
  const { players } = site;
  const member = getMemberByUsername((await params).username, players);
  if (!member) notFound();
  const next = players[(players.indexOf(member) + 1) % players.length];
  return (
    <div className="member-page container-shell">
      <nav aria-label="Player profiles" className="profile-nav">
        <Link className="link-arrow" href="/#members"><ArrowLeft size={17} /> All players</Link>
        {players.length > 1 && (
          <Link className="link-arrow" href={getMemberPageHref(next)}>Next player <ArrowRight size={17} /></Link>
        )}
      </nav>
      <div className="player-profile">
        <div>
          <p className="origin">Bl0odM0on <span>/</span> Player</p>
          <h1>{member.name || member.username}</h1>
          {member.name && <p className="sub">@{member.username}</p>}
          {member.specialization && <p className="player-focus">{member.specialization}</p>}
          {member.bio && <p className="sub">{member.bio}</p>}
          <PlayerLinks player={member} />
        </div>
      </div>
      <PlayerHistory record={getPlayerRecord(member, listTeamEvents(site), site.participation)} />
    </div>
  );
}
