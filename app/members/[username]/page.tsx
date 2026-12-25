import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getMemberByUsername } from "@/data/members";
import { findPlayer, viewer } from "@/lib/platform";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).username, robots: { index: false } };
}

export default async function PlayerPage({ params }: Props) {
  const current = await viewer();
  const player = findPlayer((await params).username);
  if (!player) notFound();
  const teamMember = getMemberByUsername(player.username);
  return (
    <div className="platform container-shell">
      <Link className="link-arrow" href="/#members"><ArrowLeft size={17} /> All players</Link>
      <div className="player-profile">
        <p className="origin">{teamMember ? "Team member" : "Player"}</p>
        <h1>{player.name || player.username}</h1>
        {player.name && <p className="sub">@{player.username}</p>}
        {player.field && <p className="player-focus">{player.field}</p>}
        <div className="profile-links">
          {current?.id === player.id && <Link className="btn btn--primary" href="/profile">Edit profile</Link>}
          {teamMember && (
            <a className="btn btn--outline" target="_blank" rel="noopener noreferrer" href={teamMember.profileUrl}>
              CTFtime profile <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
