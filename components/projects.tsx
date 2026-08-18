import Image from "next/image";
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
            <div className="sm:flex sm:gap-8">
              <div className="min-w-0 sm:flex-1">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-ink transition-colors duration-200 group-hover:text-accent-strong">
                  {featured.title}
                </h3>
                <p className="mt-3 max-w-[70ch] text-base leading-relaxed text-ink-muted">
                  {featured.description}
                </p>
                <Tags tags={featured.tags} />
                <ProjectLinks links={featured.links} />
              </div>

              {featured.image && (
                /* The mascot is taller than the text block, so left in normal
                   flow it would set the card's height and strand empty space
                   beside the copy. From sm up the wrapper stretches to the
                   text column instead and the image fills it absolutely,
                   contributing no intrinsic height of its own: the card stays
                   sized by its copy and the mascot sits centred within it. */
                <div className="relative mx-auto mt-8 h-40 w-32 shrink-0 sm:mx-0 sm:mt-0 sm:h-auto sm:w-40 lg:w-48">
                  <Image
                    src={featured.image.src}
                    alt={featured.image.alt}
                    sizes="(min-width: 1024px) 12rem, (min-width: 640px) 10rem, 8rem"
                    /* The negative vertical insets let the mascot grow into
                       the card's own padding (p-8, md:p-10) rather than past
                       it, so it gets larger without the card getting taller
                       and without clipping. Height is what binds here, not
                       width: at this aspect it never fills the wrapper across,
                       so widening the wrapper alone would change nothing.

                       Top and bottom are offset by one step rather than being
                       equal, which sits the mascot slightly low without
                       resizing it. Each still leaves 4px before the card edge
                       clips. */
                    className="h-full w-full object-contain sm:absolute sm:inset-x-0 sm:-top-5 sm:-bottom-7 sm:h-auto sm:w-auto md:-top-7 md:-bottom-9"
                  />
                </div>
              )}
            </div>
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
