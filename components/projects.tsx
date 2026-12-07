"use client";

import Image from "next/image";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { cloud, gradient, grain, streaks } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { paintRock, ROCK_BOX } from "@/lib/paint/island";
import { PALETTES, type Mode, type Stops } from "@/lib/paint/palettes";
import { PaintedLayers, type Painter } from "@/components/scene/painted-layers";
import { projects, type Project } from "@/lib/data";

/* Above the clouds. The band opens on the cloud sea left behind by lift-off, holds a
   high open sky where the projects float on their rocks, and closes on a thick cloud
   wall, the one the journey goes down through next. */
const BAND: Record<Mode, Stops> = {
  day: [[0, "#f4e4e8"], [0.05, "#d9ebf0"], [0.3, "#8fc8e0"], [0.62, "#56aab4"], [0.88, "#9fd2e6"], [1, "#eef0f2"]],
  night: [[0, "#6e6fa3"], [0.05, "#5b5f93"], [0.3, "#34497f"], [0.62, "#1b2f5e"], [0.88, "#34497f"], [1, "#6e6fa3"]],
};

function* paintBand(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(303), night = mode === "night";
  ctx.fillStyle = gradient(ctx, 0, h, BAND[mode]);
  ctx.fillRect(0, 0, w, h);
  if (night) {
    for (let i = 0; i < h / 4; i++) {
      ctx.globalAlpha = 0.3 + r() * 0.6;
      ctx.fillStyle = r() < 0.15 ? "#ffe9b8" : "#eef2ff";
      ctx.beginPath();
      ctx.arc(r() * w, 0.08 * h + r() * h * 0.75, 0.5 + r() * 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  streaks(ctx, w, h, r, Math.round(h / 120), p.streak);
  yield;
  // the cloud sea at the top, continuing the hero's
  for (let x = -w * 0.1; x < w * 1.1; x += w * (0.18 + r() * 0.08)) cloud(ctx, x, h * 0.012 + r() * 30, w * (0.26 + r() * 0.1), 150, r, p.cloud);
  yield;
  // small clouds drifting between the islands
  for (let i = 0; i < Math.round(h / 420); i++) {
    cloud(ctx, r() * w, h * (0.12 + r() * 0.7), w * (0.08 + r() * 0.08), 46 + r() * 30, r, p.cloudFar);
    if (i % 3 === 2) yield;
  }
  // the cloud wall at the bottom, thickening row by row
  for (let row = 0; row < 4; row++) {
    const y = h - 260 + row * 70, ch = 120 + row * 30;
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.2 + r() * 0.08)) cloud(ctx, x, y, w * (0.3 + r() * 0.12), ch, r, row < 2 ? p.cloudFar : p.cloud);
    yield;
  }
  grain(ctx, w, h, 0.06);
}

const paintRocks: Painter[] = Array.from({ length: 12 }, (_, i) => (ctx, w, _h, mode) => paintRock(ctx, w, mode, 140 + i * 37));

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
        <PaintedLayers id={`rock-${index}`} paint={paintRocks[index % paintRocks.length]} dpr="crisp" className="inset-0" />
      </div>
    </li>
  );
}

export function Projects() {
  return (
    <section id="projects" className="relative -mt-px overflow-hidden pb-72 pt-40 md:pt-48">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(#f4e4e8,#d9ebf0_5%,#8fc8e0_30%,#56aab4_62%,#9fd2e6_88%,#eef0f2)] dark:bg-[linear-gradient(#6e6fa3,#5b5f93_5%,#34497f_30%,#1b2f5e_62%,#34497f_88%,#6e6fa3)]"
      />
      <PaintedLayers id="projects-band" paint={paintBand} className="inset-0" />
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
