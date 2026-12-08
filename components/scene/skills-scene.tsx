"use client";

import { cloud, drawGrass, gradient, paintMeadowTile, seedGrass } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { CLOUD_COOL, HAZE_COOL, PALETTES, type Mode } from "@/lib/paint/palettes";
import { SEAM, SKILLS_WALL as WALL } from "@/lib/scene/layout";
import { PaintedLayers } from "./painted-layers";
import { LiveCanvas, type LiveMaker } from "./live-canvas";
import { TiledLayer, type TilePainter } from "./tiled-layer";

/* A low bank of cloud across the join, from the Journey's meadow to this one: one row of
   whole clouds on the join and a thinner one under it, fading into the field, which the
   band's own gradient and a repeating meadow tile carry from there. */
function* paintWall(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(404);
  const cool = CLOUD_COOL[mode], body = cool.body, clear = `rgba(${parseInt(body.slice(1, 3), 16)},${parseInt(body.slice(3, 5), 16)},${parseInt(body.slice(5, 7), 16)},0)`;
  // transparent above the join, the wall's body across it, thinning into the field below
  ctx.fillStyle = gradient(ctx, 0, h, [[0, clear], [(SEAM - 40) / h, clear], [(SEAM + 30) / h, body], [(SEAM + 80) / h, body], [1, `rgba(${HAZE_COOL[mode]},0)`]]);
  ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < 2; row++) {
    const y = SEAM + row * 70, ch = 120 - row * 40;
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.2 + r() * 0.08)) cloud(ctx, x, y, w * (0.3 + r() * 0.12), ch, r, row < 2 ? cool : p.cloudFar);
    yield;
  }
}

const meadowTile: TilePainter = (ctx, size, mode) => paintMeadowTile(ctx, size, PALETTES[mode], 404);

const fringe: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 515, { top: 0.55, bottom: 1.05 });
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};

export function SkillsBackdrop() {
  return (
    <>
      <TiledLayer id="skills-meadow" paint={meadowTile} className="inset-x-0 bottom-0" style={{ top: SEAM + WALL }} />
      <PaintedLayers id="skills-wall" paint={paintWall} className="inset-x-0 top-0" style={{ height: SEAM + WALL + 160 }} />
    </>
  );
}

export function SkillsFringe() {
  return <LiveCanvas make={fringe} className="inset-x-0 bottom-0 h-40 w-full" />;
}
