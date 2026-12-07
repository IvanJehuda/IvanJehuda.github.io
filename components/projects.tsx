import Image from "next/image";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { ROCK_BOX } from "@/lib/paint/island";
import { SEAM } from "@/lib/scene/layout";
import { ProjectsBackdrop, RockBackdrop } from "@/components/scene/projects-scene";
import { projects, type Project } from "@/lib/data";

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Built with">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-[#eef5dc] px-3 py-1 font-mono text-xs tracking-[0.02em] text-ink dark:bg-[#dfe4f3]">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function Links({ links }: { links: Project["links"] }) {
  if (!links?.length) return null;
  return (
    <div className="ml-auto flex shrink-0 items-center gap-3">
      {links.map((link) =>
        /* A repo link is recognisable from the mark alone; the label moves to aria-label. */
        new URL(link.url).hostname === "github.com" ? (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            title={link.label}
            className="grid size-10 place-items-center rounded-full text-accent transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roof"
          >
            <GithubLogo size={22} weight="fill" />
          </a>
        ) : (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-full bg-accent px-4 py-2.5 text-[15px] font-semibold text-accent-foreground transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-roof"
          >
            {link.label}
            <ArrowUpRight size={14} weight="bold" />
          </a>
        ),
      )}
    </div>
  );
}

/* One project: a cloud card resting on its own floating rock. A mascot, when there is
   one, stands on the rock's grass beside the card rather than inside it. */
function ProjectIsland({ project, index }: { project: Project; index: number }) {
  const wide = !!project.featured;
  const mascot = project.image;
  return (
    <li
      className={`bob relative list-none ${wide ? "lg:col-span-2" : index % 2 === 0 ? "lg:mt-24" : ""}`}
      style={{ animationDuration: `${8 + (index % 4)}s`, animationDelay: `${-index * 1.7}s`, ["--bob" as string]: "-10px" }}
    >
      <div className={`relative z-10 flex items-end gap-4 ${wide ? "lg:mx-auto lg:w-[84%]" : ""}`}>
        <article className={`cloud-card flex min-w-0 flex-col p-6 md:p-7 ${mascot ? "w-full sm:w-[74%]" : "w-full"}`}>
          <div className="flex items-start gap-3">
            {project.logo && <Image src={project.logo.src} alt={project.logo.alt} className="size-9 shrink-0 rounded-xl" />}
            <h3 className={`font-display font-semibold tracking-[-0.01em] text-ink ${wide ? "text-2xl md:text-[28px] md:leading-9" : "text-[22px] leading-7"}`}>
              {project.title}
            </h3>
          </div>
          <p className="mt-3 text-base leading-[1.7] text-ink-muted md:text-[17px]">{project.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Tags tags={project.tags} />
            <Links links={project.links} />
          </div>
        </article>
        {mascot && (
          <Image
            src={mascot.src}
            alt={mascot.alt}
            sizes="(min-width: 640px) 180px, 0px"
            className="relative -mb-3 hidden h-auto w-[24%] max-w-[180px] drop-shadow-[0_14px_14px_rgb(34_64_83/0.25)] sm:block"
          />
        )}
      </div>
      {/* the rock: its grass top tucks under the card's bottom edge */}
      <div
        className={`relative z-0 mx-auto -mt-[11%] w-[88%] ${wide ? "lg:-mt-[9%] lg:w-[78%]" : ""}`}
        style={{ aspectRatio: `${ROCK_BOX.w} / ${ROCK_BOX.h}` }}
      >
        <RockBackdrop index={index} />
      </div>
    </li>
  );
}

export function Projects() {
  return (
    <section id="projects" className="relative z-10 overflow-hidden pb-72" style={{ marginTop: -SEAM, paddingTop: SEAM + 170 }}>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(transparent,transparent_120px,#f4e4e8_230px,#d9ebf0_340px,#8fc8e0_30%,#56aab4_62%,#9fd2e6_88%,#eef0f2)] dark:bg-[linear-gradient(transparent,transparent_120px,#6e6fa3_230px,#5b5f93_340px,#34497f_30%,#1b2f5e_62%,#34497f_88%,#6e6fa3)]"
      />
      <ProjectsBackdrop />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <h2 className="font-display text-[40px] text-ink dark:text-on-sky font-medium leading-tight tracking-[-0.02em] md:text-[56px] md:leading-[60px]">
          Selected Works
        </h2>
        <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted dark:text-on-sky-soft">
          Things I have built, each on its own little island.
        </p>
        <ul className="mt-14 grid gap-x-10 gap-y-6 lg:grid-cols-2">
          {projects.map((project, i) => (
            <ProjectIsland key={project.title} project={project} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
