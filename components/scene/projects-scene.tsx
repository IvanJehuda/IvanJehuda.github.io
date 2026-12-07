"use client";

import { cloud, paintStarTile, streaks } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { paintRock } from "@/lib/paint/island";
import { PALETTES, type Mode } from "@/lib/paint/palettes";
import { PaintedLayers, type Painter } from "./painted-layers";
import { TiledLayer, type TilePainter } from "./tiled-layer";

/* Above the clouds. The band's sky is a CSS gradient (free); only its two edges are
   painted: the cloud sea it opens on, left behind by lift-off, and the cloud wall it
   closes on, the one the journey goes down through next. Stars at night are a tile. */

export const PROJECTS_TOP = 280;
export const PROJECTS_BOTTOM = 460;

function* paintTop(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(303);
  streaks(ctx, w, h, r, 4, p.streak);
  for (let x = -w * 0.1; x < w * 1.1; x += w * (0.18 + r() * 0.08)) cloud(ctx, x, 6 + r() * 30, w * (0.26 + r() * 0.1), 150, r, p.cloud);
  yield;
  for (let i = 0; i < 3; i++) cloud(ctx, r() * w, h * (0.6 + r() * 0.3), w * (0.08 + r() * 0.08), 46 + r() * 30, r, p.cloudFar);
}

function* paintBottom(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(313);
  for (let i = 0; i < 3; i++) cloud(ctx, r() * w, h * (0.1 + r() * 0.2), w * (0.08 + r() * 0.08), 46 + r() * 30, r, p.cloudFar);
  yield;
  for (let row = 0; row < 4; row++) {
    const y = h - 260 + row * 70, ch = 120 + row * 30;
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.2 + r() * 0.08)) cloud(ctx, x, y, w * (0.3 + r() * 0.12), ch, r, row < 2 ? p.cloudFar : p.cloud);
    yield;
  }
}

const stars: TilePainter = (ctx, size, mode) => paintStarTile(ctx, size, mode === "night", 77);
const paintRocks: Painter[] = Array.from({ length: 12 }, (_, i) => (ctx, w, _h, mode) => paintRock(ctx, w, mode, 140 + i * 37));

export function ProjectsBackdrop() {
  return (
    <>
      <TiledLayer id="projects-stars" paint={stars} size={512} className="inset-x-0 bottom-[460px] top-[280px]" />
      <PaintedLayers id="projects-top" paint={paintTop} className="inset-x-0 top-0" style={{ height: PROJECTS_TOP }} />
      <PaintedLayers id="projects-bottom" paint={paintBottom} className="inset-x-0 bottom-0" style={{ height: PROJECTS_BOTTOM }} />
    </>
  );
}

export function RockBackdrop({ index }: { index: number }) {
  return <PaintedLayers id={`rock-${index}`} paint={paintRocks[index % paintRocks.length]} dpr="crisp" className="inset-0" />;
}
