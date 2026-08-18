import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { SectionShader } from "@/components/section-shader";
import { projects, type Project } from "@/lib/data";

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full bg-accent-soft px-3 py-1 font-mono text-xs text-accent-strong dark:text-accent"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function ProjectLinks({ links }: { links: Project["links"] }) {
  if (!links || links.length === 0) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-4">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-sm font-medium text-accent hover:text-accent-strong"
        >
          {link.label}
          <ArrowUpRight size={14} weight="bold" />
        </a>
      ))}
    </div>
  );
}

export function Projects() {
  const [featured, ...rest] = projects;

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
          <SectionHeading
            title="Selected Work"
            subtitle="A mix of campus engineering, applied machine learning, and research."
          />
        </Reveal>

        <Reveal>
          <article className="group relative overflow-hidden paper-surface rounded-2xl border border-border bg-surface p-8 transition-colors duration-200 hover:border-accent md:p-10">
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-strong transition-transform duration-300 group-hover:scale-x-100"
            />
            <h3 className="font-display text-2xl font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-accent-strong">
              {featured.title}
            </h3>
            <p className="mt-3 max-w-[70ch] text-base leading-relaxed text-ink-muted">
              {featured.description}
            </p>
            <Tags tags={featured.tags} />
            <ProjectLinks links={featured.links} />
          </article>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {rest.map((project, i) => (
            <Reveal key={project.title} delay={Math.min((i + 1) * 0.05, 0.2)}>
              <article className="group relative overflow-hidden paper-surface h-full rounded-2xl border border-border bg-surface p-7 transition-colors duration-200 hover:border-accent">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-accent to-accent-strong transition-transform duration-300 group-hover:scale-x-100"
                />
                <h3 className="font-display text-lg font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-accent-strong">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  {project.description}
                </p>
                <Tags tags={project.tags} />
                <ProjectLinks links={project.links} />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
