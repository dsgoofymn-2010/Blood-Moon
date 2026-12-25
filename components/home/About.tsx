import { WindScene } from "@/components/ui/WindScene";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SmartLink } from "@/components/ui/SmartLink";
import { ArrowDown } from "lucide-react";

export function About({ about }: { about: string }) {
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad about">
      <WindScene scene="torii" />
      <div className="container-shell">
        <Reveal>
          <SectionLabel label="About us" />
          <h2 className="section-title" id="about-title">
            One team.<br />One <span className="text-crimson">moon.</span>
          </h2>
          <p>{about}</p>
          <SmartLink href="/#arsenal" className="link-arrow mt-8">
            Explore our disciplines <ArrowDown size={16} aria-hidden />
          </SmartLink>
        </Reveal>
      </div>
    </section>
  );
}
