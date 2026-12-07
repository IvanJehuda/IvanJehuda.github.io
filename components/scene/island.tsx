"use client";

import type { CSSProperties } from "react";
import { drawIslandFx, ISLAND_BOX, islandAnchors, paintIsland, type IslandVariant } from "@/lib/paint/island";
import type { Mode } from "@/lib/paint/palettes";
import { LiveCanvas, type LiveMaker } from "./live-canvas";
import { PaintedLayers, type Painter } from "./painted-layers";

const paintFlying: Painter = (ctx, w, _h, mode: Mode) => paintIsland(ctx, w, mode, "flying");
const paintLanded: Painter = (ctx, w, _h, mode: Mode) => paintIsland(ctx, w, mode, "landed");
const fxFlying: LiveMaker = (w, _h, dpr) => (ctx, t, mode) => drawIslandFx(ctx, w, islandAnchors("flying"), t, mode, dpr);
const fxLanded: LiveMaker = (w, _h, dpr) => (ctx, t, mode) => drawIslandFx(ctx, w, islandAnchors("landed"), t, mode, dpr);

/** The house on its rock, sized by its width; height follows the 400 × 440 design box. */
export function Island({
  id,
  variant,
  className = "",
  style,
}: {
  id: string;
  variant: IslandVariant;
  className?: string;
  style?: CSSProperties;
}) {
  const flying = variant === "flying";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      style={{ aspectRatio: `${ISLAND_BOX.w} / ${ISLAND_BOX.h}`, ...style }}
    >
      <div className="relative h-full w-full">
        <PaintedLayers id={id} paint={flying ? paintFlying : paintLanded} dpr="crisp" className="inset-0" />
        <LiveCanvas make={flying ? fxFlying : fxLanded} className="inset-0 h-full w-full" />
      </div>
    </div>
  );
}
