import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { SectionShader } from "@/components/section-shader";
import { ProjectDeck } from "@/components/project-deck";
import { projects } from "@/lib/data";

export function Projects() {
  return (
    <section
      id="projects"
      className="relative overflow-hidden border-b border-border bg-bg-soft py-14 md:py-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <SectionShader variant="mesh-drift" className="absolute inset-0" />
        {/* The heading and its subtitle sit straight on the field, so the top
            fifth holds at the AA floor for ink-muted and no further. Past that
            only opaque cards and the gaps between them cover the field, so the
            middle drops hard and carries most of the gradient. The bottom
            returns toward ground to keep the section border clean against the
            neighbouring band. */}
        <div className="absolute inset-0 bg-linear-to-b from-bg-soft/80 from-20% via-bg-soft/28 via-62% to-bg-soft/78 dark:from-bg-soft/52 dark:via-bg-soft/22 dark:to-bg-soft/50" />
      </div>

      <Container className="relative">
        <Reveal>
          <SectionHeading title="Selected Works" />
        </Reveal>
      </Container>

      {/* Wider than the reading column on purpose: a fan that actually fans
          needs more room than max-w-5xl allows, and squeezing it into the text
          container is what forced the deck to stack almost straight up.

          Pulled up against the heading too. SectionHeading carries mb-10/mb-14
          for every section on the page, so tightening this one happens here
          rather than in that shared component. */}
      <div className="relative mx-auto -mt-6 w-full max-w-7xl px-6 md:px-8 md:-mt-8">
        <Reveal>
          <ProjectDeck projects={projects} />
        </Reveal>
      </div>
    </section>
  );
}
