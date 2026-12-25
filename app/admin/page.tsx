import type { Metadata } from "next";
import { adminEnabled, isAdmin, minimumPasswordLength } from "@/lib/admin";
import { getSite } from "@/lib/site";
import { getTeamEvents } from "./participation";
import { Dashboard, Login } from "./Dashboard";
import "./admin.css";

export const metadata: Metadata = {
  title: "Team admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const site = await isAdmin() ? getSite() : null;
  return (
    <div className="admin container-shell">
      {site ? (
        <Dashboard site={site} events={await getTeamEvents(site)} />
      ) : (
        <Login enabled={adminEnabled} minimumLength={minimumPasswordLength} />
      )}
    </div>
  );
}
