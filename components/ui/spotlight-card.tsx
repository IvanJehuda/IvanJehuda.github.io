"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* Publishes the pointer position to the active card as --gx / --gy, in
   percentages of that card's own box.

   Percentages rather than pixels, and only the active card, both for the same
   reason. getBoundingClientRect() reports the axis-aligned box of an element
   after its transform, so for the rotated cards fanned out behind, mapping a
   cursor into their local space would be wrong. The active card is the one
   exception: at the front of the fan its rotation is zero and only a uniform
   scale remains, and a percentage is invariant under uniform scale.

   One listener for the whole deck, and the DOM read plus the writes are all
   deferred into a single animation frame: pointer events fire faster than the
   compositor paints, so doing this per event is work thrown away. */
export function SpotlightArea({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    // The glow is painted only under a fine pointer (see globals.css), so
    // there is nothing to track on a touch screen.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let clientX = 0;
    let clientY = 0;
    let lit: HTMLElement | null = null;

    const write = () => {
      frame = 0;
      const target = root.querySelector<HTMLElement>("[data-glow][data-active]");

      if (target !== lit) {
        lit?.style.removeProperty("--gx");
        lit?.style.removeProperty("--gy");
        lit = target;
      }
      if (!lit) return;

      const rect = lit.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      lit.style.setProperty(
        "--gx",
        `${((clientX - rect.left) / rect.width) * 100}%`,
      );
      lit.style.setProperty(
        "--gy",
        `${((clientY - rect.top) / rect.height) * 100}%`,
      );
    };

    const onMove = (event: PointerEvent) => {
      clientX = event.clientX;
      clientY = event.clientY;
      if (!frame) frame = requestAnimationFrame(write);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* Carries no logic and no injected stylesheet. The upstream component rendered
   a <style> tag inside every instance, duplicating the same rules once per
   card; those rules live in globals.css instead. data-active marks the one
   card SpotlightArea should light. */
export function SpotlightCard({
  children,
  className = "",
  active = false,
}: {
  children: ReactNode;
  className?: string;
  active?: boolean;
}) {
  return (
    <div data-glow {...(active ? { "data-active": "" } : null)} className={className}>
      {children}
    </div>
  );
}
