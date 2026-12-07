"use client";

import { cloud, dab, drawGrass, gradient, grain, seedGrass } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { FIELD_HIGH, PALETTES, type Mode } from "@/lib/paint/palettes";
import { PaintedLayers } from "@/components/scene/painted-layers";
import { LiveCanvas, type LiveMaker } from "@/components/scene/live-canvas";
import { skillGroups } from "@/lib/data";

const WALL = 300; // px of cloud the journey passes through before the meadow opens up

/* Through the clouds and down to the meadow, seen from above in late light: the wall
   thins row by row, then the field, with round clumps of flowers and grass texture. */
function* paintBand(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], r = rng(404);
  ctx.fillStyle = gradient(ctx, WALL * 0.5, h, FIELD_HIGH[mode]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = gradient(ctx, 0, WALL, [[0, p.cloud.body], [0.7, p.cloud.body], [1, `rgba(${p.haze},0)`]]);
  ctx.fillRect(0, 0, w, WALL);
  yield;
  for (let i = 0; i < Math.round((w * h) / 9000); i++) {
    const x = r() * w, y = WALL * 0.6 + r() * (h - WALL * 0.6), rad = 10 + r() * 34, col = p.flowers[(r() * p.flowers.length) | 0];
    for (let k = 0; k < 14; k++) dab(ctx, x + (r() - 0.5) * rad * 2, y + (r() - 0.5) * rad, 1.4 + r() * 2.4, 1.2 + r() * 2, col, 0.75);
    if (i % 40 === 39) yield;
  }
  ctx.lineCap = "round";
  for (let i = 0; i < Math.round((w * h) / 1400); i++) {
    const x = r() * w, y = WALL * 0.6 + r() * h, a = r() * Math.PI;
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = p.grass[(r() * 4) | 0];
    ctx.lineWidth = 1 + r();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 3);
    ctx.stroke();
    if (i % 600 === 599) yield;
  }
  ctx.globalAlpha = 1;
  for (let row = 0; row < 4; row++) {
    const y = row * 70 + 20, ch = 150 - row * 26;
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.2 + r() * 0.08)) cloud(ctx, x, y, w * (0.3 + r() * 0.12), ch, r, row < 2 ? p.cloud : p.cloudFar);
    yield;
  }
  grain(ctx, w, h, 0.07);
}

const fringe: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 515, { top: 0.55, bottom: 1.05 });
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};

/* Pastel pills that read as flower colours, each holding ink at well over 4.5:1. */
const PETALS = [
  "bg-[#fbe3f0] dark:bg-[#e2d9f1]",
  "bg-[#eef5dc] dark:bg-[#d9e6e2]",
  "bg-[#e3f1f8] dark:bg-[#d6e0f2]",
  "bg-[#f8f1c8] dark:bg-[#ece6cf]",
  "bg-[#ece8f7] dark:bg-[#dcd7f0]",
  "bg-[#fbe4e5] dark:bg-[#ead9e6]",
];
const BUDS = ["#f585cf", "#a9d159", "#56aab4", "#e6d24a", "#a99ad6", "#f0abb0"];

export function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden pb-44" style={{ paddingTop: WALL + 40 }}>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#f4e4e8,#f4e4e8_6%,#cfe39a_14%,#b4d66a_55%,#8fbf4f)] dark:bg-[linear-gradient(#6e6fa3,#6e6fa3_6%,#33504f_14%,#2a4644_55%,#203836)]" />
      <PaintedLayers id="skills-band" paint={paintBand} className="inset-0" />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <h2 className="font-display text-[40px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[56px] md:leading-[60px] dark:text-on-sky">
          Skills
        </h2>
        <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted dark:text-on-sky-soft">
          What grows in the garden: languages, frameworks and the habits that keep things working.
        </p>
        <div className="mt-12 columns-1 gap-6 md:columns-2 lg:columns-3">
          {skillGroups.map((group, gi) => (
            <section key={group.category} className="cloud-card mb-6 break-inside-avoid p-6" aria-labelledby={`skill-${gi}`}>
              <h3 id={`skill-${gi}`} className="font-display flex items-center gap-2.5 text-xl font-semibold text-ink">
                <span aria-hidden="true" className="size-3 rounded-full" style={{ background: BUDS[gi % BUDS.length], boxShadow: `0 0 0 4px ${BUDS[gi % BUDS.length]}33` }} />
                {group.category}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item, i) => (
                  <li key={item} className={`rounded-full px-3 py-1.5 text-sm leading-snug text-ink ${PETALS[(gi + i) % PETALS.length]}`}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <LiveCanvas make={fringe} className="inset-x-0 bottom-0 h-40 w-full" />
    </section>
  );
}
