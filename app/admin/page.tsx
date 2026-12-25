import type { Metadata } from "next";
import { isAdmin, setupMessage } from "@/lib/admin";
import { getSite } from "@/lib/site";
import { getTeamEvents } from "./participation";
import { Dashboard, Login } from "./Dashboard";
import "./admin.css";

export const metadata: Metadata = {
  title: "Team admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const site = await isAdmin() ? await getSite() : null;
  return (
    <div className="admin container-shell">
      {site ? (
        <Dashboard site={site} events={await getTeamEvents(site)} />
      ) : (
        <Login setupMessage={setupMessage} />
      )}
    </div>
  );
}
