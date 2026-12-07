"use client";

import { useRef } from "react";
import { Island } from "@/components/scene/island";
import { lerpPath, progress, useScrollFrame, type PathPoint } from "@/lib/scene/scroll";
import { useMotionAllowed } from "@/lib/scene/hooks";

/* Where the small house sits on screen through the journey, as a fraction of the way
   from the top of Projects to the start of the Journey. It climbs a little above the
   islands, comes down through the clouds, then sinks toward the horizon and shrinks into
   the distance, where the journey's path shows it already landed at the vanishing point.
   y is a fraction of the viewport height. */
const PATH: PathPoint[] = [
  { at: 0, y: 0.14, x: 0, scale: 1 },
  { at: 0.3, y: 0.1, x: 0, scale: 1 },
  { at: 0.65, y: 0.3, x: 0, scale: 0.85 },
  { at: 1, y: 0.34, x: 0, scale: 0.4 },
];

/**
 * The flying house keeps the traveller company from the end of lift-off until the
 * path comes into view. Desktop only (below 900px it would cover the copy); only
 * transforms move, the house itself is painted once.
 */
export function CompanionHouse() {
  const box = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useScrollFrame(() => {
    const el = box.current;
    const projects = document.getElementById("projects");
    const journey = document.getElementById("experience");
    if (!el || !projects || !journey) return;
    const vh = window.innerHeight, y = window.scrollY;
    // from lift-off until the path comes into view, where the house is already waiting
    // far off at the vanishing point
    const start = projects.offsetTop - vh * 0.3, end = journey.offsetTop + vh * 0.1;
    const p = progress(y, start, end - start);
    const pt = lerpPath(PATH, p);
    const shown = y > start && y < end;
    el.style.opacity = shown ? "1" : "0";
    el.style.transform = motion
      ? `translateY(${pt.y * vh}px) scale(${pt.scale})`
      : `translateY(${0.14 * vh}px)`;
  }, true, [motion]);

  return (
    <div
      ref={box}
      aria-hidden="true"
      className="pointer-events-none fixed right-[3vw] top-0 z-20 hidden w-[clamp(110px,9vw,150px)] opacity-0 transition-opacity duration-700 will-change-transform min-[900px]:block"
    >
      <Island id="companion-island" variant="flying" className="bob w-full" />
    </div>
  );
}
