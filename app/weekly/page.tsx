import Link from "next/link";
import { Plus } from "lucide-react";
import { RoomList } from "@/components/platform/RoomList";
import { Refresh } from "@/components/platform/Refresh";
import { rooms, viewer } from "@/lib/platform";

export const metadata = { title: "Weekly CTF", alternates: { canonical: "/weekly" } };

export default async function Weekly() {
  const player = await viewer();
  const events = rooms();
  const now = Date.now();
  const current = events.filter(room => room.end > now);
  const past = events.filter(room => room.end <= now);
  return (
    <div className="platform container-shell">
      <Refresh />
      <div className="platform-bar">
        <div>
          <h1>Weekly CTF</h1>
          <p className="sub">Join a seven-day competition or host your own.</p>
        </div>
        <Link href={player ? "/weekly/new" : "/login?next=/weekly/new"} className="btn btn--primary">
          <Plus size={18} /> Create room
        </Link>
      </div>
      <h2>Open and upcoming</h2>
      {current.length ? <RoomList rooms={current} player={player?.id} /> : (
        <div className="rooms-empty">
          <h3>No rooms scheduled</h3>
          <p>Start a room with one challenge. Players can join, submit flags and compare scores as soon as it opens.</p>
          {!player && <Link className="btn btn--outline" href="/signup?next=/weekly/new">Sign up to host</Link>}
        </div>
      )}
      {past.length > 0 && <section className="past"><h2>Past competitions</h2><RoomList rooms={past} player={player?.id} /></section>}
    </div>
  );
}
