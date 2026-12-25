import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { competitions, getBestPlacement, getTopFinishes } from "@/data/competitions";

export function About() {
  const stats = [
    ["Best placement", `#${getBestPlacement(competitions)}`],
    ["Top 100 finishes", getTopFinishes(competitions).length],
  ];
  return (
    <section id="about" aria-labelledby="about-title" className="section-pad about">
      <div className="container-shell">
        <Reveal>
          <SectionLabel index="02" label="About us" />
          <h2 className="section-title" id="about-title">
            One team.<br />One <span className="text-crimson">moon.</span>
          </h2>
          <p>We’re Bl0odM0on, a Capture the Flag team from India. Also known as Cyber Moon, we trade ideas and test each other’s theories until someone finds the flag.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <dl className="team-stats">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
