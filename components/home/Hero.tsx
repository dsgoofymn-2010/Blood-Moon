import { WindScene } from "@/components/ui/WindScene";
import Image from "next/image";
import { ArrowDown, ArrowUpRight, CalendarDays } from "lucide-react";
import { HeroEmbers } from "@/components/home/HeroEmbers";
import { SmartLink } from "@/components/ui/SmartLink";
import { type Competition, getBestPlacement, getTopFinishes } from "@/data/competitions";
import { team } from "@/data/team";

interface HeroProps {
  tagline: string;
  playerCount: number;
  results: Competition[];
}

export function Hero({ tagline, playerCount, results }: HeroProps) {
  const best = getBestPlacement(results);
  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="landscape" aria-hidden="true">
        <WindScene scene="summit" />
        <HeroEmbers />
      </div>
      <div className="container-shell hero-inner">
        <div className="hero-copy">
          <p className="origin">Capture the Flag Team <span>/</span> India</p>
          <h1 id="hero-heading" aria-label={team.name}>
            <Image
              src="/logo/brush.webp"
              alt={team.name}
              width={1660}
              height={553}
              unoptimized
              fetchPriority="high"
              loading="eager"
            />
          </h1>
          <p className="motto">{tagline}</p>
          <div className="hero-actions">
            <SmartLink href="/#members" className="btn btn--primary">
              Meet the team <ArrowDown size={17} aria-hidden />
            </SmartLink>
            <SmartLink href="/achievements" className="btn btn--outline">
              View results <ArrowUpRight size={17} aria-hidden />
            </SmartLink>
          </div>
        </div>
        <div className="hero-bottom">
          <dl className="hero-record">
            <div><dt>Players</dt><dd>{playerCount}</dd></div>
            <div><dt>CTFs played</dt><dd>{results.length}</dd></div>
            <div><dt>Best rank</dt><dd>{best ? "#" + best : "—"}</dd></div>
            <div><dt>Top 100 finishes</dt><dd>{getTopFinishes(results).length}</dd></div>
          </dl>
          <SmartLink href="/#upcoming" className="explore">
            <CalendarDays size={18} aria-hidden /> Calendar <ArrowDown size={16} aria-hidden />
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
