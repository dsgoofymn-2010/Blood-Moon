import type { Metadata } from "next";
import { Achievements } from "@/components/home/Achievements";
import { CTFtimePanel } from "@/components/home/CTFtimePanel";
import { getCTFtimeTeam } from "@/lib/ctftime";
import { createPageMetadata } from "@/lib/metadata";

export const revalidate = 3600;

export const metadata: Metadata = createPageMetadata({
  title: "Achievements",
  description:
    "Bl0odM0on's recorded 2026 CTFtime record: eight competitions, two top-100 finishes, event placements, CTF Points and CTFtime Rating Points.",
  path: "/achievements",
});

export default async function AchievementsPage() {
  const ctftime = await getCTFtimeTeam();

  return <Achievements page ctftimePanel={<CTFtimePanel result={ctftime} />} />;
}
