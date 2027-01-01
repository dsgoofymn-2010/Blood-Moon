import type { Metadata } from "next";
import { isAdmin, setupMessage } from "@/lib/admin";
import { listMemberMotivations, listPlayers, listRequests } from "@/lib/accounts";
import { getSite } from "@/lib/site";
import { getTeamEvents } from "./participation";
import { Dashboard, Login } from "./Dashboard";
import "./admin.css";

export const metadata: Metadata = {
  title: "Team admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!await isAdmin()) {
    return <div className="admin container-shell"><Login setupMessage={setupMessage} /></div>;
  }
  const site = await getSite();
  const [events, requests, players, motivations] = await Promise.all([
    getTeamEvents(site), listRequests(), listPlayers(), listMemberMotivations(),
  ]);
  return (
    <div className="admin container-shell">
      <Dashboard site={site} events={events} requests={requests} accounts={players} motivations={motivations} />
    </div>
  );
}
