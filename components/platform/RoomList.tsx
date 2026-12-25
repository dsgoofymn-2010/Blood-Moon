import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { roomTime, status, type Room } from "@/lib/platform";

export function RoomList({ rooms, player }: { rooms: Room[]; player?: number }) {
  return (
    <ul className="room-list">
      {rooms.map(room => {
        const state = status(room);
        return (
          <li key={room.id}>
            <Link href={`/weekly/${room.id}`}>
              <div>
                <span className="room-status" data-state={state}>{state}</span>
                <h3>{room.title}</h3>
                <p>{room.host === player ? "Hosting" : "By " + room.username} · {room.players} {room.players === 1 ? "player" : "players"} · {room.challenges} {room.challenges === 1 ? "challenge" : "challenges"}</p>
              </div>
              <p>{state === "Scheduled" ? "Starts " : state === "Closed" ? "Ended " : "Ends "}
                {roomTime(state === "Scheduled" ? room.start : room.end)}
              </p>
              <ArrowUpRight aria-hidden size={18} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
