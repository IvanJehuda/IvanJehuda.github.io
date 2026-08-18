import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { ExperienceTimeline } from "@/components/experience-timeline";
import { experience } from "@/lib/data";

export function Experience() {
  return (
    <section id="experience" className="border-b border-border bg-bg-soft py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Experience"
            subtitle="Teaching, organizing, and an upcoming internship in quality assurance."
          />
        </Reveal>

        <div className="relative">
          <div
            className="absolute bottom-2 left-[7px] top-2 w-px bg-gradient-to-b from-accent/60 via-border to-transparent"
            aria-hidden="true"
          />
          <ExperienceTimeline items={experience} />
        </div>
      </Container>
    </section>
  );
}
