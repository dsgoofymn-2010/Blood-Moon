import Image from "next/image";
import { ArrowDown, ArrowRight, Users } from "lucide-react";
import { HeroEmbers } from "@/components/home/HeroEmbers";
import { SmartLink } from "@/components/ui/SmartLink";
import { team } from "@/data/team";

export function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-heading">
      <div className="landscape" aria-hidden="true">
        <Image
          src="/images/summit.webp"
          alt=""
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          className="scene"
        />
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
          <p className="motto">{team.tagline}</p>
          <div className="hero-actions">
            <SmartLink href="/weekly" className="btn btn--primary">
              Weekly CTF <ArrowRight size={18} aria-hidden />
            </SmartLink>
            <SmartLink href="/#members" className="btn btn--outline">
              <Users size={17} aria-hidden /> Players
            </SmartLink>
          </div>
        </div>
        <div className="hero-bottom">
          <SmartLink href="/#members" className="explore">
            <ArrowDown size={18} aria-hidden />Scroll <span>to explore</span>
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
