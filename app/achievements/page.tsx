import { Suspense } from "react";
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

async function TeamStandings() {
  return <CTFtimePanel result={await getCTFtimeTeam()} />;
}

export default function AchievementsPage() {
  return (
    <Achievements
      page
      ctftimePanel={
        <Suspense fallback={<p className="mono-label p-6" role="status">Loading CTFtime standings...</p>}>
          <TeamStandings />
        </Suspense>
      }
    />
  );
}
