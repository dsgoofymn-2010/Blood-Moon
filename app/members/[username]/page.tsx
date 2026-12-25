import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getMemberByUsername } from "@/data/members";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: (await params).username, robots: { index: false } };
}

export default async function MemberPage({ params }: Props) {
  const member = getMemberByUsername((await params).username);
  if (!member) notFound();
  return (
    <div className="member-page container-shell">
      <Link className="link-arrow" href="/#members"><ArrowLeft size={17} /> All players</Link>
      <div className="player-profile">
        <p className="origin">Team member</p>
        <h1>{member.name || member.username}</h1>
        {member.name && <p className="sub">@{member.username}</p>}
        {member.specialization && <p className="player-focus">{member.specialization}</p>}
        <div className="profile-links">
          <a className="btn btn--outline" target="_blank" rel="noopener noreferrer" href={member.profileUrl}>
            CTFtime profile <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}
