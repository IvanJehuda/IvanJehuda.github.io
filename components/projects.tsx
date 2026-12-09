import Image from "next/image";
import { ArrowUpRight, GithubLogo, Trophy } from "@phosphor-icons/react/dist/ssr";
import { ROCK_BOX } from "@/lib/paint/island";
import { SEAM } from "@/lib/scene/layout";
import { ProjectsBackdrop, RockBackdrop } from "@/components/scene/projects-scene";
import { projects, type Project } from "@/lib/data";

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-[#eef5dc] px-2.5 py-0.5 font-mono text-[11px] tracking-[0.02em] text-ink dark:bg-[#dfe4f3]">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function Links({ links, className = "" }: { links: Project["links"]; className?: string }) {
  if (!links?.length) return null;
  return (
    <div className={`ml-auto flex shrink-0 items-center gap-3 ${className}`}>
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
            className="grid size-9 place-items-center rounded-full text-accent transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roof"
          >
            <GithubLogo size={20} weight="fill" />
          </a>
        ) : (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-full bg-accent px-3.5 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-roof"
          >
            {link.label}
            <ArrowUpRight size={14} weight="bold" />
          </a>
        ),
      )}
    </div>
  );
}

/* A gold medal on two red ribbon tails, pinned over a winning card's top-left corner. */
function Medal() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 76"
      className="pointer-events-none absolute -left-3 -top-7 w-[58px] sm:-left-6 -rotate-[10deg] drop-shadow-[0_6px_6px_rgb(34_64_83/0.28)]"
    >
      <defs>
        <radialGradient id="medal-gold" cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.45" stopColor="#f3c552" />
          <stop offset="1" stopColor="#c98b25" />
        </radialGradient>
      </defs>
      <path d="M17 40 L9 74 L17 68 L23 75 L28 44 Z" fill="#c4473a" />
      <path d="M39 40 L47 74 L39 68 L33 75 L28 44 Z" fill="#e0614d" />
      <circle cx="28" cy="27" r="25" fill="#b47a1f" />
      <circle cx="28" cy="27" r="22.5" fill="url(#medal-gold)" />
      <circle cx="28" cy="27" r="17" fill="none" stroke="#c98b25" strokeWidth="1.5" strokeDasharray="2 2.6" />
      <path
        d="M28 15.5 L31.2 23.2 L39.5 23.8 L33.1 29.1 L35.1 37.2 L28 32.8 L20.9 37.2 L22.9 29.1 L16.5 23.8 L24.8 23.2 Z"
        fill="#fff6d6"
        stroke="#d69a30"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* One project: a cloud card resting on its own floating rock. A mascot, when there is
   one, stands on the rock's grass beside the card rather than inside it. After the
   featured one they sit two to a row, three on a wide screen, with alternate islands
   floating a little lower so the rows don't read as a grid. */
function ProjectIsland({ project, index }: { project: Project; index: number }) {
  const wide = !!project.featured;
  const mascot = project.image;
  return (
    <li
      className={`bob relative list-none ${wide ? "lg:col-span-2 xl:col-span-3" : `${index % 2 === 0 ? "lg:mt-14" : ""} ${(index - 1) % 3 === 1 ? "xl:mt-12" : "xl:mt-0"}`}`}
      style={{ animationDuration: `${8 + (index % 4)}s`, animationDelay: `${-index * 1.7}s`, ["--bob" as string]: "-10px" }}
    >
      <div className={`relative z-10 flex items-end gap-3 ${wide ? "lg:mx-auto lg:w-[76%]" : ""}`}>
        <article className={`cloud-card relative flex min-w-0 flex-col p-5 ${project.award ? "ring-2 ring-[#f0c45c]/70" : ""} ${mascot ? `w-full sm:w-[76%] ${wide ? "" : "xl:w-full"}` : "w-full"}`}>
          {project.award && (
            <>
              <Medal />
              <p className="mb-3 ml-7 flex items-center gap-2.5 self-start rounded-2xl bg-[#fbecc0] py-1.5 pl-2.5 pr-4 text-[#83540f]">
                <Trophy size={22} weight="fill" className="shrink-0 text-[#d69a30]" />
                <span className="flex flex-col">
                  <span className="font-mono text-[11px] font-semibold uppercase leading-4 tracking-[0.08em]">{project.award.title}</span>
                  <span className="text-[13px] leading-4">{project.award.event}</span>
                </span>
              </p>
            </>
          )}
          <div className="flex items-start gap-3">
            {project.logo && <Image src={project.logo.src} alt={project.logo.alt} className="size-8 shrink-0 rounded-lg" />}
            <h3 className={`font-display font-semibold tracking-[-0.01em] text-ink ${wide ? "text-[22px] leading-7 md:text-2xl md:leading-8" : "text-lg leading-6"}`}>
              {project.title}
            </h3>
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{project.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <Tags tags={project.tags} />
            {/* on a wide screen the mascot perches on this corner, so the links stop short of it */}
            <Links links={project.links} className={mascot && !wide ? "xl:mr-11" : ""} />
          </div>
        </article>
        {mascot && (
          <Image
            src={mascot.src}
            alt={mascot.alt}
            sizes="(min-width: 640px) 180px, 0px"
            // three to a row the column is narrow, so a mascot perches on the card's corner instead
            className={`relative -mb-3 hidden h-auto w-[24%] max-w-[180px] drop-shadow-[0_14px_14px_rgb(34_64_83/0.25)] sm:block ${wide ? "" : "xl:absolute xl:-bottom-4 xl:-right-7 xl:mb-0 xl:w-[78px]"}`}
          />
        )}
      </div>
      {/* the rock: its grass top tucks under the card's bottom edge */}
      <div
        className={`relative z-0 mx-auto -mt-[8%] w-[66%] ${wide ? "lg:-mt-[5%] lg:w-[52%]" : ""}`}
        style={{ aspectRatio: `${ROCK_BOX.w} / ${ROCK_BOX.h}` }}
      >
        <RockBackdrop index={index} />
      </div>
    </li>
  );
}

export function Projects() {
  return (
    <section id="projects" className="relative z-10 overflow-hidden pb-44" style={{ marginTop: -SEAM, paddingTop: SEAM + 130 }}>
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
        <ul className="mt-10 grid gap-x-8 gap-y-4 lg:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, i) => (
            <ProjectIsland key={project.title} project={project} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
