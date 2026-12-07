"use client";

import { useRef } from "react";
import { Island } from "@/components/scene/island";
import { lerpPath, progress, useScrollFrame, type PathPoint } from "@/lib/scene/scroll";
import { useMotionAllowed } from "@/lib/scene/hooks";

/* Where the small house sits on screen through the journey, as a fraction of the way
   from the top of Projects to the top of Contact. It climbs a little above the
   islands, then comes down through the clouds and along the path toward the ground,
   where the landing scene takes over. y is a fraction of the viewport height. */
const PATH: PathPoint[] = [
  { at: 0, y: 0.14, x: 0, scale: 1 },
  { at: 0.3, y: 0.1, x: 0, scale: 1 },
  { at: 0.55, y: 0.36, x: 0, scale: 0.92 },
  { at: 0.85, y: 0.6, x: 0, scale: 0.85 },
  { at: 1, y: 0.72, x: 0, scale: 0.8 },
];

/**
 * The flying house keeps the traveller company from the end of lift-off until the
 * landing comes into view. Desktop only (below 900px it would cover the copy); only
 * transforms move, the house itself is painted once.
 */
export function CompanionHouse() {
  const box = useRef<HTMLDivElement>(null);
  const motion = useMotionAllowed();

  useScrollFrame(() => {
    const el = box.current;
    const projects = document.getElementById("projects");
    const contact = document.getElementById("contact");
    if (!el || !projects || !contact) return;
    const vh = window.innerHeight, y = window.scrollY;
    const start = projects.offsetTop - vh * 0.3, end = contact.offsetTop - vh * 0.6;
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
