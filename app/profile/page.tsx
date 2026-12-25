import Link from "next/link";
import { redirect } from "next/navigation";
import { updateProfile, logout } from "@/app/actions";
import { ActionForm } from "@/components/platform/ActionForm";
import { ProfileFields } from "@/components/platform/Account";
import { RoomList } from "@/components/platform/RoomList";
import { rooms, viewer } from "@/lib/platform";

export const metadata = { title: "My profile", robots: { index: false } };

export default async function Profile({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const player = await viewer();
  if (!player) redirect("/login");
  const saved = (await searchParams).saved;
  const mine = rooms(player.id);

  return (
    <div className="platform container-shell">
      <div className="platform-bar">
        <h1>My profile</h1>
        <form action={logout}><button className="btn btn--outline">Log out</button></form>
      </div>
      <div className="platform-grid">
        <section>
          <h2>Public details</h2>
          <p className="sub">Signed in as <Link href={`/members/${player.username}`}>@{player.username}</Link></p>
          <ActionForm action={updateProfile} submit="Save changes">
            <ProfileFields player={player} />
            {saved === "1" && <p role="status">Profile saved.</p>}
          </ActionForm>
        </section>
        <section>
          <div className="platform-bar">
            <h2>My rooms</h2>
            <Link className="btn btn--outline" href="/weekly/new">Create room</Link>
          </div>
          {mine.length ? <RoomList rooms={mine} player={player.id} /> : (
            <p className="sub">Rooms you join or host will appear here. <Link href="/weekly">Browse weekly CTFs</Link></p>
          )}
        </section>
      </div>
    </div>
  );
}
