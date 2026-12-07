"use client";

import { useEffect, useRef } from "react";
import { cloud, dab, drawGrass, gradient, grain, paintSky, seedGrass, softDab } from "@/lib/paint/brushes";
import { crispDpr, rng, sizeCanvas, type PaintJob } from "@/lib/paint/core";
import { paintIsland } from "@/lib/paint/island";
import { PALETTES, type Mode } from "@/lib/paint/palettes";
import { SEAM } from "@/lib/scene/layout";
import { useInView, useMotionAllowed, useSceneMode, useStableSize } from "@/lib/scene/hooks";
import { useScrollFrame } from "@/lib/scene/scroll";
import { PaintedLayers } from "./painted-layers";
import { LiveCanvas, type LiveMaker } from "./live-canvas";

/* On the ground at last: one-point perspective, eye level. A dirt path runs from under
   the reader's feet to the vanishing point on the horizon, where the house waits, small
   and far, for the landing that closes the page. The scene stays put while the journey's
   stops scroll past it, and the path's stones come toward the reader as they go. */

const HORIZON = 0.36; // of the viewport height
const pathHalf = (w: number) => w * (w < 768 ? 0.3 : 0.2); // half the path's width at the bottom edge

function* paintGround(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], night = mode === "night", r = rng(707);
  const hz = h * HORIZON, vx = w / 2, half = pathHalf(w);
  // sky, its stops squeezed above the horizon
  const sky = p.sky.map(([o, c]) => [Math.min(1, (o / 0.74) * HORIZON), c] as [number, string]);
  yield* paintSky(ctx, w, hz + 6, sky, { night, streak: p.streak, seed: 71, moon: { x: w * 0.82, y: h * 0.1 }, stars: 160 });
  // low clouds and the far blue hills on the horizon
  for (let i = 0; i < 6; i++) cloud(ctx, r() * w, hz - h * (0.02 + r() * 0.05), w * (0.14 + r() * 0.12), h * (0.05 + r() * 0.03), r, p.cloudFar);
  const hill = night ? "#3b4f5e" : "#9cc6b0";
  for (let i = 0; i < 18; i++) softDab(ctx, (i / 17) * w + (r() - 0.5) * 60, hz + 2, w * (0.08 + r() * 0.06), h * (0.02 + r() * 0.02), hill, 0.85);
  yield;
  // the field: pale and hazy far off, rich near the reader
  ctx.globalAlpha = 1;
  ctx.fillStyle = gradient(ctx, hz, h, night ? [[0, "#3a5660"], [0.25, "#2e4a4d"], [1, "#1c3034"]] : [[0, "#cfe3a6"], [0.25, "#b4d66a"], [1, "#7fb052"]]);
  ctx.fillRect(0, hz, w, h - hz);
  const haze = ctx.createLinearGradient(0, hz, 0, hz + h * 0.06);
  haze.addColorStop(0, `rgba(${p.haze},.8)`);
  haze.addColorStop(1, `rgba(${p.haze},0)`);
  ctx.fillStyle = haze;
  ctx.fillRect(0, hz, w, h * 0.06);
  yield;
  // flowers in perspective: world x across the field, depth z; size and spacing shrink with distance
  for (let i = 0; i < 2600; i++) {
    const z = 1 + Math.pow(r(), 2.2) * 60, X = (r() - 0.5) * 70;
    if (Math.abs(X) < 1.15) continue;
    const x = vx + (X * half) / z, y = hz + (h - hz) / z;
    if (x < -10 || x > w + 10) continue;
    const s = 9 / z;
    if (r() < 0.35) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = p.grass[(r() * 4) | 0];
      ctx.lineWidth = Math.max(0.5, s * 0.25);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * s, y - s * 1.6);
      ctx.stroke();
    } else dab(ctx, x, y, s * 0.6, s * 0.36, p.flowers[(r() * p.flowers.length) | 0], 0.85);
    if (i % 500 === 499) yield;
  }
  // the path: a trapezoid to the vanishing point, darker trodden edges, lighter worn middle
  const path = new Path2D();
  path.moveTo(vx - 1.5, hz + 1);
  path.lineTo(vx + 1.5, hz + 1);
  path.lineTo(vx + half, h);
  path.lineTo(vx - half, h);
  path.closePath();
  ctx.globalAlpha = 1;
  ctx.fillStyle = gradient(ctx, hz, h, night ? [[0, "#6d6a8c"], [1, "#5d5a7c"]] : [[0, "#ead6a8"], [1, "#d2b27e"]]);
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = gradient(ctx, hz, h, night ? [[0, "rgba(141,138,171,.6)"], [1, "rgba(141,138,171,.25)"]] : [[0, "rgba(246,234,204,.7)"], [1, "rgba(241,224,184,.35)"]]);
  ctx.beginPath();
  ctx.moveTo(vx, hz + 1);
  ctx.lineTo(vx + half * 0.45, h);
  ctx.lineTo(vx - half * 0.45, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // grass spilling over both edges, scaled by depth
  for (let i = 0; i < 900; i++) {
    const z = 1 + Math.pow(r(), 1.6) * 50, side = r() < 0.5 ? -1 : 1;
    const X = side * (1 + (r() - 0.3) * 0.12);
    const x = vx + (X * half) / z, y = hz + (h - hz) / z, s = 10 / z;
    dab(ctx, x, y - s * 0.2, s * 0.7, s * 0.3, p.grass[(r() * 4) | 0], 0.9, (r() - 0.5) * 0.6);
    if (i % 450 === 449) yield;
  }
  // the house, small and far, where the path ends
  const size = Math.max(70, w * 0.07);
  ctx.save();
  ctx.translate(vx - size / 2, hz - size * 1.1 * 0.55);
  yield* paintIsland(ctx, size, mode, "landed", 41);
  ctx.restore();
  grain(ctx, w, h, 0.06);
}

/* Stones on the path, drawn for the reader's position along it: walking moves them
   toward the viewer. Redrawn only when the scroll position changes. */
const walked = () => {
  const s = document.getElementById("experience");
  return s ? Math.max(0, window.scrollY - s.offsetTop) / 260 : 0;
};

function WalkingStones() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { w, h } = useStableSize(ref);
  const inView = useInView(ref);
  const motion = useMotionAllowed();
  const mode = useSceneMode();
  const draw = useRef<(walk: number) => void>(() => {});

  useEffect(() => {
    const c = ref.current;
    if (!c || !w || !h) return;
    const d = crispDpr(), ctx = sizeCanvas(c, w, h, d), hz = h * HORIZON, vx = w / 2, half = pathHalf(w);
    const night = mode === "night";
    const top = night ? "#9a97b8" : "#efe2c4", side = night ? "#5d5a7c" : "#b8996a";
    draw.current = (walk) => {
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const DZ = 0.55, first = Math.floor(walk / DZ);
      for (let n = first + 80; n >= first; n--) {
        const z = n * DZ - walk + 0.9;
        if (z < 0.9) continue;
        const r = rng(n * 7919 + 13);
        for (let k = 0; k < 2; k++) {
          const X = (r() - 0.5) * 1.5, x = vx + (X * half) / z, y = hz + (h - hz) / z;
          const rx = (half * (0.08 + r() * 0.05)) / z, ry = rx * 0.38;
          if (rx < 0.4) continue;
          ctx.globalAlpha = Math.min(1, 0.4 + 2 / z);
          ctx.fillStyle = side;
          ctx.beginPath();
          ctx.ellipse(x, y + ry * 0.35, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = top;
          ctx.beginPath();
          ctx.ellipse(x, y, rx * 0.92, ry * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };
    draw.current(walked());
  }, [w, h, mode]);

  useScrollFrame(
    () => draw.current(walked()),
    motion && inView,
    [motion, inView],
  );

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}

const foreground: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 727, { top: 0.5, bottom: 1.05 }, 1.2);
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};

/* The cloud row across the join with Skills: the meadow seen from above gives way to the
   ground seen at eye level, through a band of low mist. */
function* paintMist(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  yield* paintMistAt(ctx, w, h, mode, SEAM, 717);
}

/* A wash of the far-cloud tone with a row of whole clouds centred on y = at. */
function* paintMistAt(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode, at: number, seed: number): PaintJob {
  const SEAM = at;
  const p = PALETTES[mode], r = rng(seed);
  const body = p.cloudFar.body;
  const clear = `rgba(${parseInt(body.slice(1, 3), 16)},${parseInt(body.slice(3, 5), 16)},${parseInt(body.slice(5, 7), 16)},0)`;
  ctx.fillStyle = gradient(ctx, 0, h, [[0, clear], [(SEAM - 70) / h, clear], [(SEAM + 10) / h, body], [(SEAM + 50) / h, body], [(SEAM + 170) / h, clear], [1, clear]]);
  ctx.fillRect(0, 0, w, h);
  for (let x = -w * 0.08; x < w * 1.1; x += w * (0.16 + r() * 0.06)) cloud(ctx, x, SEAM - 4 + r() * 18, w * (0.26 + r() * 0.1), 140, r, p.cloudFar);
  yield;
}

export function JourneyScene() {
  return (
    <>
      <PaintedLayers id="journey-ground" paint={paintGround} className="inset-0" />
      <WalkingStones />
      <LiveCanvas make={foreground} className="inset-x-0 bottom-0 h-[22%] w-full" />
    </>
  );
}

const paintLandingMist = (ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode) => paintMistAt(ctx, w, h, mode, 120, 727);

/** The mist across the join into the landing. */
export function LandingMist() {
  return <PaintedLayers id="landing-mist" paint={paintLandingMist} className="inset-x-0 top-0 z-[1]" style={{ height: 340 }} />;
}

export function JourneyMist() {
  return <PaintedLayers id="journey-mist" paint={paintMist} className="inset-x-0 top-0 z-[1]" style={{ height: SEAM + 220 }} />;
}
