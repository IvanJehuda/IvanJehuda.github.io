"use client";

import { paintMeadowTile } from "@/lib/paint/brushes";
import { PALETTES } from "@/lib/paint/palettes";
import { TiledLayer, type TilePainter } from "./tiled-layer";

/* The meadow from above, continuing the skills band, for the path to wind through. */
const meadowTile: TilePainter = (ctx, size, mode) => paintMeadowTile(ctx, size, PALETTES[mode], 505);

export function JourneyBackdrop() {
  return <TiledLayer id="journey-meadow" paint={meadowTile} className="inset-0" />;
}
