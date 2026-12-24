import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Counter } from "@/components/ui/Counter";
import { Reveal } from "@/components/ui/Reveal";
import {
  competitions,
  getBestPlacement,
  getTopFinishes,
  sumRatingPoints,
} from "@/data/competitions";
import { members } from "@/data/members";
import { team } from "@/data/team";

const stats = [
  {
    label: "Registered Members",
    value: members.length,
    format: "pad2" as const,
  },
  {
    label: "Recorded Competitions",
    value: competitions.length,
    format: "pad2" as const,
  },
  {
    label: "Sum of Listed Rating Points",
    value: sumRatingPoints(competitions),
    format: "decimal3" as const,
  },
  {
    label: "Best Event Placement",
    value: getBestPlacement(competitions) ?? 0,
    format: "rank" as const,
  },
  {
    label: "Top 100 Finishes",
    value: getTopFinishes(competitions).length,
    format: "pad2" as const,
  },
];

export function About() {
  return (
    <section id="about" className="section-pad relative overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 h-[32rem] w-[32rem] rounded-full bg-blood/[0.06] blur-[140px]"
      />
      <span
        aria-hidden="true"
        lang="ja"
        className="jp-vertical pointer-events-none absolute right-[max(1.25rem,2.8vw)] top-28 hidden text-[0.7rem] text-white/20 xl:block"
      >
        血月
      </span>

      <div className="container-shell relative">
        <Reveal>
          <SectionLabel index="01" label="About" aside="Bl0odM0on / Cyber Moon" />
        </Reveal>

        <div className="mt-10 grid gap-14 sm:mt-12 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          <div className="lg:col-span-5">
            <Reveal>
              <h2 className="section-title text-[clamp(3.3rem,5.8vw,5.8rem)] leading-[0.86]">
                United Under
                <br />
                One Moon<span className="text-crimson">.</span>
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="mt-7 max-w-[33rem] text-[1rem] leading-[1.82] text-[#b8b8b8] sm:text-[1.05rem]">
                {team.about}
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-9 flex items-center gap-4">
                <span lang="ja" className="font-jp text-sm tracking-[0.3em] text-crimson">
                  血月
                </span>
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
                <span className="mono-label">India / IN</span>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <figure className="mt-10 hidden max-w-[21rem] border-l border-blood/70 pl-5 lg:block">
                <blockquote className="font-sans text-[1.2rem] leading-snug tracking-[-0.015em] text-[#dedede]">
                  &ldquo;{team.tagline}&rdquo;
                </blockquote>
                <figcaption className="mono-label mt-3">Team motto</figcaption>
              </figure>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <Reveal className="col-span-8 sm:col-span-7">
                <figure className="relative aspect-[4/5] overflow-hidden border border-[#2c1515] bg-panel">
                  <Image
                    src="/images/about-katana.webp"
                    alt="A katana standing on a dark mountain peak in front of the blood moon"
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 54vw, 62vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10"
                  />
                  <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/75">
                    <span>01 / Moon and blade</span>
                    <span lang="ja" className="font-jp text-xs tracking-[0.2em] text-white/60">
                      影
                    </span>
                  </figcaption>
                </figure>
              </Reveal>

              <Reveal delay={0.1} className="col-span-4 flex flex-col gap-4 pt-8 sm:col-span-5 sm:gap-5 sm:pt-14">
                <div className="relative aspect-[3/4] overflow-hidden border border-line bg-panel max-sm:aspect-[2/3]">
                  <Image
                    src="/textures/blood-moon-disc-512.webp"
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 22vw, 28vw"
                    className="object-cover opacity-95"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/55"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-between p-3 sm:p-4">
                    <span className="self-end font-mono text-[0.55rem] uppercase tracking-[0.2em] text-white/70">
                      Est. moon
                    </span>
                    <span
                      lang="ja"
                      className="font-jp text-4xl font-medium tracking-[0.12em] text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-5xl"
                    >
                      武士
                    </span>
                  </div>
                </div>

                <div className="border-l border-blood/70 pl-3 sm:pl-4">
                  <p className="font-display text-4xl leading-none text-ink sm:text-5xl">08</p>
                  <p className="mono-label mt-2 leading-relaxed">
                    Minds
                    <br />
                    One moon
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.08} className="col-span-12">
                <figure className="relative aspect-[16/8] overflow-hidden border border-line bg-panel">
                  <Image
                    src="/images/about-landscape.webp"
                    alt="Layered black mountains, a crimson river and a red moon in an ink-wash landscape"
                    fill
                    sizes="(min-width: 1024px) 54vw, 100vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15"
                  />
                  <figcaption className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-4 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white/70 sm:inset-x-5 sm:bottom-5">
                    <span>Under the blood moon</span>
                    <span>Bl0odM0on</span>
                  </figcaption>
                </figure>
              </Reveal>
            </div>
          </div>
        </div>

        <Reveal className="mt-16 sm:mt-20 lg:mt-24">
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-5 lg:gap-x-8">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`stat-cell ${index === 4 ? "col-span-2 sm:col-span-1" : ""}`}
              >
                <p className="stat-value">
                  <Counter value={stat.value} format={stat.format} />
                </p>
                <p className="stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-[#777]">
            Numbers reflect the eight recorded 2026 competitions and the eight registered members.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
