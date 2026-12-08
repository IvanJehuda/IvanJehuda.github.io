/* The Experience walk: one valley seen at eye level, like the hero and Contact. The sky
   takes the top, the meadow the rest, and every role stands somewhere on it: the oldest
   far off by the horizon, each newer one closer, the newest at your feet. Shared by the
   section (card placement) and its painter.

   Ground-plane perspective: on screen, size grows in proportion to the distance below the
   horizon, so depth d = (y - horizon) / (height - horizon) is also the scale of anything
   standing at y. */

import { SEAM } from "./layout";

export const WALK = {
  /** Horizon, from the top of the section (whose first SEAM px hide under the clouds). */
  horizon: SEAM + 400,
  /** The meadow, from the horizon to the bottom. Its last ~110px hold no stop: the
      clouds where the next section joins lie across them. */
  ground: 640,
  /** Depth of the oldest and the newest stop, and of the "Now" stone under the newest. */
  near: 0.74,
  now: 0.83,
  far: 0.1,
} as const;

export const WALK_HEIGHT = WALK.horizon + WALK.ground;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export const stopDepth = (i: number, n: number) => (n > 1 ? WALK.far + ((WALK.near - WALK.far) * i) / (n - 1) : WALK.near);
export const stopY = (i: number, n: number, h: number) => WALK.horizon + stopDepth(i, n) * (h - WALK.horizon);
export const depthAt = (y: number, h: number) => clamp((y - WALK.horizon) / (h - WALK.horizon), 0, 1);

/** The path's centre, as a fraction of the width. It swings to one side at each stop,
    alternating, so every card has open meadow beside it; the swing widens up close. The
    oldest card takes the right, clear of the heading. */
export function pathX(d: number, n: number) {
  const freq = n > 1 ? (Math.PI * (n - 1)) / (WALK.near - WALK.far) : 8;
  return 0.5 + (0.015 + 0.2 * d) * Math.sin(-Math.PI / 2 + (d - WALK.far) * freq);
}

/** Half the path's width in px. */
export const pathHalf = (d: number, w: number) => 2 + d * Math.min(w, 1440) * 0.085;

/** A lantern's scale and its height in px at depth d. */
export const lanternScale = (d: number) => 0.5 + d * 1.5;
export const lanternHeight = (d: number) => 70 * lanternScale(d);
/** The lantern stands this far out from the path's edge, toward its card. */
export const lanternGap = (d: number) => 8 + d * 24;

/** Which side a stop's card takes: away from where the path swings. */
export const cardSide = (i: number, n: number): "left" | "right" => (pathX(stopDepth(i, n), n) > 0.5 ? "left" : "right");

/** How big a card is drawn at rest: small by the horizon, full size up close. */
export const cardScale = (d: number) => 0.5 + (0.5 * d) / WALK.near;
