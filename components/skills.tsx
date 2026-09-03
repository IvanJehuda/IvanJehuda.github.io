import type { IconType } from "react-icons";
import {
  SiCss,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGit,
  SiGithubactions,
  SiGitlab,
  SiGooglegemini,
  SiHtml5,
  SiJavascript,
  SiK6,
  SiLangchain,
  SiNextdotjs,
  SiNodedotjs,
  SiOllama,
  SiPydantic,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiRender,
  SiSqlite,
  SiStryker,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { SectionShader } from "@/components/section-shader";
import { SpotlightArea } from "@/components/ui/spotlight-card";
import { DiagonalMarquee } from "@/components/ui/diagonal-marquee";
import { skillGroups } from "@/lib/data";

const skillIcons: Record<string, IconType> = {
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  Python: SiPython,
  "HTML/CSS": SiHtml5,
  "Next.js": SiNextdotjs,
  React: SiReact,
  "Tailwind CSS": SiTailwindcss,
  "Vanilla JS (single-file SPA, no framework)": SiJavascript,
  "CSS Design Tokens": SiCss,
  "Node.js": SiNodedotjs,
  Express: SiExpress,
  FastAPI: SiFastapi,
  Pydantic: SiPydantic,
  SQLite: SiSqlite,
  PyTorch: SiPytorch,
  LangChain: SiLangchain,
  "Google Gemini": SiGooglegemini,
  Ollama: SiOllama,
  Git: SiGit,
  "GitHub Actions": SiGithubactions,
  "GitLab CI": SiGitlab,
  Docker: SiDocker,
  Render: SiRender,
  "Mutation Testing (Stryker)": SiStryker,
  "Load & Stress Testing (k6)": SiK6,
  "pytest (30+ test modules)": SiPytest,
};

function SkillPill({ name }: { name: string }) {
  const Icon = skillIcons[name];

  return (
    /* data-glow opts into the same ring and wash the project cards use, so the
       border and fill are left alone on hover. A solid accent border would
       light the whole edge at once and flatten the very thing the glow is for,
       and over --surface the wash lands close enough to accent-soft to stand in
       for the fill it replaces. Only the text still switches, which is also the
       one piece of feedback that survives on a coarse pointer, where the glow
       is gated off entirely.

       Two shadow layers rather than one. The tight 2px layer keeps the edge
       crisp against the field behind it, and the wider offset layer is what
       actually reads as height; a single shadow has to pick one job or the
       other. Dark mode runs both deeper, since a shadow on a near-black ground
       has far less room to register. */
    <span
      data-glow
      data-pill
      className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-surface px-4 py-2 text-sm text-ink-muted shadow-[0_1px_2px_rgb(36_31_26/0.07),0_4px_10px_-3px_rgb(36_31_26/0.13)] transition-colors duration-200 hover:text-accent-strong dark:shadow-[0_1px_2px_rgb(0_0_0/0.3),0_5px_12px_-3px_rgb(0_0_0/0.5)]"
    >
      {Icon ? (
        <Icon
          size={15}
          className="shrink-0 text-ink-muted/70 transition-colors duration-200 group-hover:text-accent-strong"
        />
      ) : null}
      {name}
    </span>
  );
}

/* One row per category, so related tools travel together and a glance at any
   single band still reads as a coherent group rather than a shuffled bag. */
const marqueeRows = skillGroups.map((group) => ({
  id: group.category,
  items: group.items.map((item) => <SkillPill key={item} name={item} />),
}));

/* Selected Works, directly above, runs this same variant. Left identical the
   two fields read as one continuous run straight through the border between
   them, so this instance gets its own seed, rotation and pan.

   The seed carries the change on weaker hardware too. Under mediump the shader
   reduces it with mod(u_seed, 31.0); Selected Works' 7280 lands on 26 and this
   lands on 13, so the two stay apart there rather than collapsing onto the same
   value once precision drops.

   Module scope because SectionShader memoises on this object. Built inline it
   would be a new reference every render, rebuilding the uniforms and snapping
   the field back to its opening pose each pass. */
/* Fed to the marquee and to the spotlight both. The glow maps the cursor by
   undoing this rotation, so the two reading different numbers would leave the
   light sitting off the pointer with nothing to point at the cause. */
const SKILLS_ANGLE = -11;

const SKILLS_FIELD = {
  seed: 1594,
  rotate: 1.204,
  offsetX: 0.18,
  offsetY: 0.12,
};

export function Skills() {
  return (
    /* No vertical padding, and no band inside. An earlier pass wrapped the rows
       in their own bordered bg-soft panel, which put soft/bg/soft/bg/soft and
       three hairlines inside ~700px and made the carousel read as a section of
       its own, detached from the heading above it. The section is now a single
       field: shader, rows, heading, in that order. --bg is only the floor for
       browsers with no WebGL. */
    <section id="skills" className="relative overflow-hidden border-b border-border bg-bg">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <SectionShader
          variant="mesh-drift"
          overrides={SKILLS_FIELD}
          className="absolute inset-0"
        />
      </div>

      {/* The only child in normal flow, so the band's height is the section's
          height. The rows are meant to overflow it and clip at both edges
          rather than sit inside a margin. */}
      <SpotlightArea track="pointer" angle={SKILLS_ANGLE} className="relative">
        <div aria-hidden="true">
          <DiagonalMarquee
            rows={marqueeRows}
            angle={SKILLS_ANGLE}
            fadeY="7%"
            rowGapClassName="gap-4 md:gap-6"
            className="h-[420px] md:h-[520px] lg:h-[525px]"
          />
        </div>
      </SpotlightArea>

      {/* Above the pills, under the heading. Type over moving content is the
          hard legibility case, so the ground is held high where the words are
          and released where only pills sit. That split is horizontal on desktop
          and vertical on mobile, where there is no right-hand side to open into
          and the heading sits centred in the band instead.

          Dark mode runs the whole ramp weaker: the field is already low-value
          there, so the same numbers would read as a grey sheet over it.

          pointer-events-none, or this would swallow the row hover-pause. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-bg/50 via-bg/90 via-50% to-bg/50 md:bg-linear-to-r md:from-bg/92 md:via-bg/55 md:via-45% md:to-bg/8 dark:from-bg/32 dark:via-bg/72 dark:to-bg/32 dark:md:from-bg/74 dark:md:via-bg/40 dark:md:to-bg/6"
      />

      {/* Without these the field would meet each border on a hard line at the
          exact point a row is being cut off, slicing pills mid-word.

          They settle to --bg, this section's own ground, rather than to the
          bg-soft of the sections either side. Landing on the neighbour's colour
          would carry it across the border and leave the line sitting in the
          middle of one flat tone, which is what made the boundary to Experience
          read as mush. Ending on our own ground puts a tonal step under each
          border and lets it do its job. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-linear-to-b from-bg to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-bg to-transparent"
      />

      <div className="pointer-events-none absolute inset-0 flex items-center">
        <Container>
          {/* SectionHeading carries mb-10/mb-14 for the stacked sections. In a
              centred flex that margin is counted as content and pushes the type
              off centre, so it is cancelled here rather than in the shared
              component. Bounded width keeps the block from covering rows it has
              no text over, since it is the one thing here that takes a pointer. */}
          <div className="type-raised pointer-events-auto -mb-10 max-w-lg md:-mb-14">
            <Reveal>
              <SectionHeading
                title="Skills"
                subtitle="Tools and methods I reach for across frontend, backend, AI, data, and quality engineering."
              />
            </Reveal>
          </div>
        </Container>
      </div>

      {/* A screen reader dropped into a looping, tripled marquee gets the same
          tool named three times and no sense of grouping. The visual field is
          hidden from it and this carries the real structure. */}
      <div className="sr-only">
        {skillGroups.map((group) => (
          <div key={group.category}>
            <h3>{group.category}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
