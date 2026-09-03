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
  track = "active",
  angle = 0,
}: {
  children: ReactNode;
  className?: string;
  /* "active" lights the one element marked data-active, which is what a deck
     with a single front card wants. "pointer" hit-tests instead, for a field of
     many equal candidates where whichever one is under the cursor should light. */
  track?: "active" | "pointer";
  /* Rotation applied to the tracked elements by an ancestor, in degrees. Needed
     because the mapping below reads a box that the rotation has already
     changed; see the comment there. */
  angle?: number;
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
      // elementFromPoint honours pointer-events: none, so overlays laid across
      // the field are skipped and anything that does take a pointer, but is not
      // a glow target, correctly yields nothing.
      const target =
        track === "pointer"
          ? (document
              .elementFromPoint(clientX, clientY)
              ?.closest<HTMLElement>("[data-glow]") ?? null)
          : root.querySelector<HTMLElement>("[data-glow][data-active]");

      if (target !== lit) {
        lit?.style.removeProperty("--gx");
        lit?.style.removeProperty("--gy");
        lit = target;
      }
      if (!lit) return;

      const rect = lit.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      let gx: number;
      let gy: number;
      if (angle) {
        /* rect is the axis-aligned box of an already-rotated element, so its
           width and height are not the element's own and cannot be divided
           into directly. Its centre can: the bounding box of a rotated
           rectangle is centred on the image of that rectangle's centre. So
           measure from the centre, turn the offset back through the rotation,
           and divide by the untransformed border box that offsetWidth reports. */
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const t = (-angle * Math.PI) / 180;
        const cos = Math.cos(t);
        const sin = Math.sin(t);
        const dx = clientX - cx;
        const dy = clientY - cy;
        gx = ((dx * cos - dy * sin) / lit.offsetWidth + 0.5) * 100;
        gy = ((dx * sin + dy * cos) / lit.offsetHeight + 0.5) * 100;
      } else {
        gx = ((clientX - rect.left) / rect.width) * 100;
        gy = ((clientY - rect.top) / rect.height) * 100;
      }

      lit.style.setProperty("--gx", `${gx}%`);
      lit.style.setProperty("--gy", `${gy}%`);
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
  }, [track, angle]);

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
