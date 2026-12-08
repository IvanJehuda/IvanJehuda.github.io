"use client";

import { cloud, gradient, paintStarTile, streaks } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { SEAM } from "@/lib/scene/layout";
import { paintRock } from "@/lib/paint/island";
import { CLOUD_COOL, PALETTES, type Mode } from "@/lib/paint/palettes";
import { PaintedLayers, type Painter } from "./painted-layers";
import { TiledLayer, type TilePainter } from "./tiled-layer";

/* Above the clouds. The band's sky is a CSS gradient (free); only its two edges are
   painted: the cloud sea it opens on, left behind by lift-off, and the cloud wall it
   closes on, the one the journey goes down through next. Stars at night are a tile. */

export const PROJECTS_TOP = SEAM + 200;
export const PROJECTS_BOTTOM = 340;

function* paintTop(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(303);
  // the join with the hero sits at SEAM: fade a cloud-body wash in just above it and out
  // below, then lay a row of whole clouds right across it
  const body = p.cloud.body, clear = `rgba(${parseInt(body.slice(1, 3), 16)},${parseInt(body.slice(3, 5), 16)},${parseInt(body.slice(5, 7), 16)},0)`;
  ctx.fillStyle = gradient(ctx, 0, h, [[0, clear], [(SEAM - 80) / h, clear], [(SEAM + 10) / h, body], [(SEAM + 60) / h, body], [(SEAM + 150) / h, clear], [1, clear]]);
  ctx.fillRect(0, 0, w, h);
  for (let x = -w * 0.08; x < w * 1.1; x += w * (0.16 + r() * 0.06)) cloud(ctx, x, SEAM - 6 + r() * 16, w * (0.26 + r() * 0.1), 150, r, p.cloud);
  yield;
  streaks(ctx, w, h, r, 3, p.streak);
  for (let i = 0; i < 3; i++) cloud(ctx, r() * w, h * (0.6 + r() * 0.3), w * (0.08 + r() * 0.08), 46 + r() * 30, r, p.cloudFar);
}

function* paintBottom(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(313);
  for (let i = 0; i < 3; i++) cloud(ctx, r() * w, h * (0.1 + r() * 0.2), w * (0.08 + r() * 0.08), 46 + r() * 30, r, p.cloudFar);
  yield;
  // a low sea of two rows under the last islands, enough to carry the eye into the
  // Journey's sky without a wall of cloud to scroll through
  for (let row = 0; row < 2; row++) {
    const y = h - 150 + row * 70, ch = 120 + row * 30;
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.2 + r() * 0.08)) cloud(ctx, x, y, w * (0.3 + r() * 0.12), ch, r, row < 2 ? p.cloudFar : CLOUD_COOL[mode]);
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
