import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { Achievements } from "@/components/home/Achievements";
import { Arsenal } from "@/components/home/Arsenal";
import { CTFtimePanel } from "@/components/home/CTFtimePanel";
import { Hero } from "@/components/home/Hero";
import { Members } from "@/components/home/Members";
import { UpcomingEvent } from "@/components/home/UpcomingEvent";
import { ArchivePreview } from "@/components/writeups/ArchivePreview";
import { getCTFtimeTeam } from "@/lib/ctftime";
import { getAllWriteups, toWriteupMeta } from "@/lib/writeups";

export const revalidate = 3600;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [ctftime, writeups] = await Promise.all([getCTFtimeTeam(), Promise.resolve(getAllWriteups())]);
  const writeupMetas = writeups.map(toWriteupMeta);
  const arsenalWriteups = writeups.map((writeup) => ({
    slug: writeup.slug,
    title: writeup.title,
    category: writeup.category,
    competition: writeup.competition,
  }));

  return (
    <>
      <Hero />
      <About />
      <Arsenal writeups={arsenalWriteups} />
      <Members />
      <Achievements ctftimePanel={<CTFtimePanel result={ctftime} />} />
      <ArchivePreview writeups={writeupMetas} />
      <UpcomingEvent />
    </>
  );
}
