"use client";

import Image from "next/image";
import { ArrowUpRight, GithubLogo } from "@phosphor-icons/react/dist/ssr";
import { motion, useReducedMotion } from "motion/react";
import { CardStack, type CardVariant } from "@/components/ui/card-stack";
import { SpotlightArea, SpotlightCard } from "@/components/ui/spotlight-card";
import type { Project } from "@/lib/data";

function Tags({ tags }: { tags: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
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
    <div className="ml-auto flex shrink-0 items-center gap-4">
      {links.map((link) =>
        /* A repo link is recognisable from the mark alone, so it drops its
           text; the label moves to aria-label for screen readers. */
        new URL(link.url).hostname === "github.com" ? (
          <a
            key={link.url}
            href={link.url}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            title={link.label}
            className="text-accent hover:text-accent-strong"
          >
            <GithubLogo size={22} weight="fill" />
          </a>
        ) : (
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
        ),
      )}
    </div>
  );
}

function ProjectDeckCard({
  project,
  active,
  variant,
  depth,
}: {
  project: Project;
  active: boolean;
  variant: CardVariant;
  depth: number;
}) {
  const wide = variant === "wide";
  const reduceMotion = useReducedMotion();

  return (
    <SpotlightCard
      active={active}
      className={`relative flex h-full w-full flex-col justify-center overflow-hidden rounded-2xl border border-border bg-surface ${
        active
          ? "shadow-[0_26px_60px_-28px_rgb(36_31_26/0.7)]"
          : "shadow-[0_14px_30px_-22px_rgb(36_31_26/0.45)]"
      } ${depth === 1 ? "recede-1" : depth >= 2 ? "recede-2" : ""} ${
        wide ? "p-7 md:p-9" : "p-6 md:p-7"
      }`}
    >
      {/* Not flex-1: cards share one height per variant, so a short card
          would otherwise push its tags to the floor, far below the copy. The
          card centres its content instead, splitting the spare height evenly
          above the title and below the tags. */}
      <div className="flex min-h-0 flex-col sm:flex-row sm:gap-7">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-3">
            {project.logo && (
              <Image
                src={project.logo.src}
                alt={project.logo.alt}
                className="size-8 shrink-0 rounded-lg ring-1 ring-border md:size-9"
              />
            )}
            <h3
              className={`font-display font-semibold tracking-tight text-ink ${
                wide ? "text-xl md:text-2xl" : "text-lg md:text-xl"
              }`}
            >
              {project.title}
            </h3>
          </div>
          {/* Descriptions run from 151 to 345 characters. The wide card holds
              the long one, so only it needs the taller clamp; the clamp is a
              floor under overflow, not the usual case. */}
          <p
            className={`mt-3 max-w-[70ch] leading-relaxed text-ink-muted ${
              wide ? "line-clamp-[7] text-sm md:text-base" : "line-clamp-5 text-sm"
            }`}
          >
            {project.description}
          </p>
        </div>

        {project.image && (
          /* The column stretches to the copy beside it and the image fills it
             absolutely, contributing no intrinsic height, so the mascot never
             drives the card's layout. object-contain keeps the whole figure
             inside the column and centres it both ways, whatever its shape.
             This column is the whole reason this card is the wide variant. */
          <div className="relative mx-auto mt-6 h-28 w-28 shrink-0 sm:mx-0 sm:mt-0 sm:h-auto sm:w-32 lg:w-40">
            <Image
              src={project.image.src}
              alt={project.image.alt}
              sizes="(min-width: 1024px) 10rem, (min-width: 640px) 8rem, 7rem"
              className="h-full w-full object-contain sm:absolute sm:inset-0"
            />
          </div>
        )}
      </div>

      {/* Spans the full card, under the mascot column too, so the links sit
          against the card's right edge rather than the copy column's. Tags
          hold the left; when both do not fit, the links wrap under the tags
          and stay right-aligned. */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6">
        <Tags tags={project.tags} />
        <ProjectLinks links={project.links} />
      </div>

      {/* Only the front card is lit, and the light comes up rather than
          switching on: the small delay lets the card settle into place first,
          so the edge reads as a consequence of arriving rather than part of
          the movement. Leaving has no delay, so the outgoing card goes dark
          immediately and never competes with the incoming one. */}
      <motion.span
        aria-hidden="true"
        className="card-edge-glow"
        initial={{ opacity: 0 }}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          delay: reduceMotion || !active ? 0 : 0.14,
          ease: "easeOut",
        }}
      />
    </SpotlightCard>
  );
}

export function ProjectDeck({ projects }: { projects: Project[] }) {
  return (
    <SpotlightArea>
      <CardStack
        items={projects}
        getKey={(project) => project.title}
        getLabel={(project) => project.title}
        /* The mascot column is what needs the extra width. Cards without one
           size down to their own copy instead. */
        getVariant={(project) => (project.image ? "wide" : "regular")}
        autoAdvance
        intervalMs={3000}
        renderCard={(project, { active, variant, depth }) => (
          <ProjectDeckCard
            project={project}
            active={active}
            variant={variant}
            depth={depth}
          />
        )}
      />
    </SpotlightArea>
  );
}
