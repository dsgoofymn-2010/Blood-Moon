import { getSite } from "@/lib/site";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Achievements } from "@/components/home/Achievements";
import { CTFtimePanel } from "@/components/home/CTFtimePanel";
import { getCTFtimeTeam } from "@/lib/ctftime";
import { createPageMetadata } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Achievements",
  description:
    "Bl0odM0on competition results, event placements, scores and CTFtime rating contributions.",
  path: "/achievements",
});

async function TeamStandings() {
  return <CTFtimePanel result={await getCTFtimeTeam()} />;
}

export default async function AchievementsPage() {
  const site = await getSite();
  return (
    <Achievements
      page
      competitions={site.results}
      updated={site.updated}
      ctftimePanel={
        <Suspense fallback={<p className="mono-label p-6" role="status">Loading CTFtime standings...</p>}>
          <TeamStandings />
        </Suspense>
      }
    />
  );
}
