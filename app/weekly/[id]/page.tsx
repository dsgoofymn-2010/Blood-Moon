import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { addChallenge, joinRoom, submitFlag } from "@/app/actions";
import { all, roomById, roomTime, standings, status, viewer } from "@/lib/platform";
import { ActionForm } from "@/components/platform/ActionForm";
import { ChallengeFields } from "@/components/platform/ChallengeFields";
import { Refresh } from "@/components/platform/Refresh";

export const metadata = { title: "CTF room", robots: { index: false } };

interface Task {
  id: number;
  title: string;
  prompt: string;
  points: number;
  solved: number;
}

export default async function Competition({ params }: { params: Promise<{ id: string }> }) {
  const player = await viewer();
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const room = roomById(Number(id));
  if (!room) notFound();
  const state = status(room);
  const host = player?.id === room.host;
  const board = standings(room.id);
  const joined = board.some(entry => entry.username === player?.username);
  const canView = host || (joined && state !== "Scheduled");
  const tasks = canView ? all<Task>(`
    SELECT c.id,c.title,c.prompt,c.points, s.solved IS NOT NULL AS solved
    FROM challenges c LEFT JOIN solves s ON s.challenge=c.id AND s.player=?
    WHERE c.room=? ORDER BY c.id`, player?.id ?? 0, room.id) : [];

  return (
    <div className="platform container-shell">
      {state !== "Closed" && <Refresh />}
      <Link href="/weekly" className="link-arrow"><ArrowLeft size={17} /> Weekly CTF</Link>
      <div className="platform-bar room-title">
        <div>
          <span className="room-status" data-state={state}>{state}</span>
          <h1>{room.title}</h1>
          <p className="sub">Hosted by {room.username} · {roomTime(room.start)} – {roomTime(room.end)}</p>
          {room.description && <p className="room-description">{room.description}</p>}
        </div>
        {!host && !joined && state !== "Closed" && (
          player ? <ActionForm action={joinRoom.bind(null, room.id)} submit="Join room" /> :
            <Link className="btn btn--primary" href={`/login?next=/weekly/${id}`}>Log in to join</Link>
        )}
      </div>
      <div className="room-layout">
        <section>
          <h2>Challenges ({room.challenges})</h2>
          {!canView && <p className="sub">
            {state === "Scheduled" ? "Challenges unlock when the room opens." : state === "Closed" ? "Submissions have closed." : "Join this room to see the challenges."}
          </p>}
          {tasks.map(task => (
            <article key={task.id} className="challenge" id={`task-${task.id}`}>
              <div className="task-line">
                <h3>{task.title}</h3>
                <span>{task.points} pts</span>
              </div>
              <p>{task.prompt}</p>
              {task.solved ? <strong className="solved"><Check size={17} /> Solved</strong> :
                !host && state === "Live" && (
                  <ActionForm action={submitFlag.bind(null, task.id)} submit="Submit flag" className="flag-entry">
                    <input name="flag" placeholder="Enter flag" aria-label={`Flag for ${task.title}`} required maxLength={256} autoComplete="off" spellCheck={false} />
                  </ActionForm>
                )}
            </article>
          ))}
          {host && state !== "Closed" && (
            <details className="task-editor">
              <summary>Add a challenge</summary>
              <ActionForm action={addChallenge.bind(null, room.id)} submit="Publish challenge">
                <ChallengeFields />
              </ActionForm>
            </details>
          )}
        </section>
        <aside>
          <h2>Leaderboard</h2>
          {board.length ? (
            <table className="leaderboard">
              <thead><tr><th>Player</th><th>Solved</th><th>Points</th></tr></thead>
              <tbody>
                {board.map((row, index) => (
                  <tr key={row.username} data-me={row.username === player?.username}>
                    <td><Link href={`/members/${row.username}`}>{index + 1}. {row.username}</Link></td>
                    <td>{row.total}</td><td>{row.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="sub">No players have joined yet.</p>}
          {host && <p className="sub">You’re hosting this room. Hosts don’t compete.</p>}
        </aside>
      </div>
    </div>
  );
}
