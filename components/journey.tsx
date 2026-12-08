import type { ReactNode } from "react";
import { WalkBackdrop, WalkGrass, WalkMist, WalkSky } from "@/components/scene/walk-scene";
import { SEAM } from "@/lib/scene/layout";
import { WALK_HEIGHT } from "@/lib/scene/walk";
import { WalkStops } from "@/components/scene/walk-stops";
import { awards, experience } from "@/lib/data";

/* "Jun 2022 - Dec 2026", "Jun 2025 - Present" → "2022–now" */
function span(periods: string[]) {
  const years = periods.flatMap((p) => p.match(/\d{4}/g) ?? []).map(Number);
  const now = periods.some((p) => /present/i.test(p));
  if (!years.length) return "";
  const lo = Math.min(...years), hi = Math.max(...years);
  return now ? `${lo}–now` : lo === hi ? `${lo}` : `${lo}–${hi}`;
}
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* A valley on the walk: as tall as the painting on a desktop, the stops' own height on
   a phone. */
function Valley({ id, labelledBy, children }: { id: string; labelledBy: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className="relative z-10 overflow-hidden" style={{ marginTop: -SEAM }}>
      <div className="relative md:h-[var(--walk-h)]" style={{ ["--walk-h" as string]: `${WALK_HEIGHT}px` }}>
        {children}
      </div>
    </section>
  );
}

/* "Jun 2025 - Present" → its start in months; a bare year ("2025", an award) counts as
   that year's end, so it stands after the roles dated within it */
const MONTHS = "JanFebMarAprMayJunJulAugSepOctNovDec";
function start(period: string) {
  const m = period.match(/(?:([A-Z][a-z]{2})\s+)?(\d{4})/);
  if (!m) return 0;
  return Number(m[2]) * 12 + (m[1] ? MONTHS.indexOf(m[1]) / 3 : 11.5);
}

/* The journey is one valley seen at eye level, like the hero and Contact: the oldest stop
   stands small by the horizon, each newer one closer, the newest at your feet. Roles hang
   a wooden plank on their lantern, an award a red banner. Far cards rest small and show
   only their title; hovering, tapping or tabbing to one brings it up to full size with
   its details. */
function ExperienceWalk() {
  const items = [
    ...experience.map(({ role, org, period, points }) => ({ role, org, period, points, kind: "work" as const })),
    ...awards.map((a) => ({ role: a.title, period: a.year, points: [a.description], kind: "award" as const })),
  ].sort((a, b) => start(a.period) - start(b.period)); // oldest first, far away
  const n = items.length, h = WALK_HEIGHT;
  return (
    <Valley id="experience" labelledBy="journey-heading">
      <WalkBackdrop stops={n} />
      <WalkSky />
      <WalkMist />
      <WalkGrass />
      <div className="relative z-[2] mx-auto max-w-6xl px-5 md:px-8" style={{ paddingTop: SEAM + 70 }}>
        <h2 id="journey-heading" className="on-sky font-display text-[40px] font-medium leading-tight tracking-[-0.02em] md:text-[56px] md:leading-[60px]">
          The Journey
        </h2>
        <p className="on-sky mt-3 max-w-[46ch] text-[17px] leading-relaxed">
          Where the path has led so far: the work, and a few things picked up along the way.
        </p>
        <p className="mt-5 inline-block rounded-full bg-[#1f3a4d]/40 px-3.5 py-1.5 font-mono text-[13px] uppercase tracking-[0.08em] text-on-sky backdrop-blur-sm">
          {count(experience.length, "role", "roles")} · {count(awards.length, "award", "awards")} · {span(items.map((e) => e.period))}
        </p>
      </div>
      <WalkStops items={items} h={h} />
    </Valley>
  );
}

export const Journey = ExperienceWalk;
