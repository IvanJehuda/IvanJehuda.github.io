"use client";

import { cloud, drawGrass, gradient, paintCloudBank, paintMeadow, paintSky, seedGrass } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { PALETTES, type Mode } from "@/lib/paint/palettes";
import { LANDING_HORIZON } from "@/lib/scene/layout";
import { PaintedLayers } from "./painted-layers";
import { LiveCanvas, type LiveMaker } from "./live-canvas";

/* Landed: the same house, its rock sunk into the meadow, under the same sky the
   journey started in. The horizon sits a little lower than in the hero. */
const HZ = LANDING_HORIZON;

function* paintLanding(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], night = mode === "night";
  const sky = p.sky.map(([o, c]) => [Math.min(1, (o / 0.74) * HZ), c] as [number, string]);
  yield* paintSky(ctx, w, h * HZ + 4, sky, { night, streak: p.streak, seed: 12, moon: { x: w * 0.12, y: h * 0.16 } });
  yield* paintCloudBank(ctx, w, h, p, h * HZ, 24);
  yield* paintMeadow(ctx, 0, h * HZ, w, h * (1 - HZ), p, { density: 0.03, seed: 78 });
}

const grass: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 616, { top: 0.45, bottom: 1.04 });
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};


export function LandingBackdrop() {
  return <PaintedLayers id="landing" paint={paintLanding} className="inset-0" />;
}

export function LandingGrass() {
  return <LiveCanvas make={grass} className="inset-x-0 bottom-0 h-[24%] w-full" />;
}

/* The join with the journey: a wash of the far-cloud tone and a row of whole clouds,
   centred on y = 120, over the top of the landing (whose own sky fades in under it). */
function* paintMist(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const at = 120, p = PALETTES[mode], r = rng(727), body = p.cloudFar.body;
  const clear = `rgba(${parseInt(body.slice(1, 3), 16)},${parseInt(body.slice(3, 5), 16)},${parseInt(body.slice(5, 7), 16)},0)`;
  ctx.fillStyle = gradient(ctx, 0, h, [[0, clear], [(at - 70) / h, clear], [(at + 10) / h, body], [(at + 50) / h, body], [(at + 170) / h, clear], [1, clear]]);
  ctx.fillRect(0, 0, w, h);
  for (let x = -w * 0.08; x < w * 1.1; x += w * (0.16 + r() * 0.06)) cloud(ctx, x, at - 4 + r() * 18, w * (0.26 + r() * 0.1), 140, r, p.cloudFar);
  yield;
}

export function LandingMist() {
  return <PaintedLayers id="landing-mist" paint={paintMist} className="inset-x-0 top-0 z-[1]" style={{ height: 340 }} />;
}
