import { getSite } from "@/lib/site";
import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { BattlePreview } from "@/components/home/BattlePreview";
import { Arsenal } from "@/components/home/Arsenal";
import { Hero } from "@/components/home/Hero";
import { Members } from "@/components/home/Members";
import { PlannedEvents } from "@/components/home/PlannedEvents";
import { ArchivePreview } from "@/components/writeups/ArchivePreview";
import { getAllWriteups, toWriteupMeta } from "@/lib/writeups";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const site = await getSite();
  const writeups = getAllWriteups();
  const writeupMetas = writeups.map(toWriteupMeta);
  const arsenalWriteups = writeups.map((writeup) => ({
    slug: writeup.slug,
    title: writeup.title,
    category: writeup.category,
    competition: writeup.competition,
  }));

  return (
    <>
      <Hero tagline={site.tagline} playerCount={site.players.length} results={site.results} />
      <Members players={site.players} />
      <About about={site.about} />
      <Arsenal writeups={arsenalWriteups} />
      <BattlePreview competitions={site.results} />
      <ArchivePreview writeups={writeupMetas} />
      <PlannedEvents />
    </>
  );
}
