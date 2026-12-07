"use client";

import { useRef } from "react";
import { ArrowRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import { paintCloudBank, paintFarClouds, paintMeadow, paintSky, cloud, gradient, seedGrass, drawGrass } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { PALETTES, type Mode } from "@/lib/paint/palettes";
import { LIFTOFF, progress, useScrollFrame } from "@/lib/scene/scroll";
import { useReducedMotion } from "@/lib/scene/hooks";
import { PaintedLayers, type Painter } from "@/components/scene/painted-layers";
import { LiveCanvas, type LiveMaker } from "@/components/scene/live-canvas";
import { Island } from "@/components/scene/island";
import { Birds, Fireflies } from "@/components/scene/ambient";
import { profile } from "@/lib/data";

/* The stage, in fractions of its height. Layers that only cover part of it are cut to
   that part (less canvas to hold), and their painters shift back into stage space. */
const HORIZON = 0.72;
const FAR = { top: 0.22, height: 0.56 };
const BANK = { top: 0.3, height: 0.7 };
const GRASS = { top: 0.68, height: 0.32 };

const paintHeroSky: Painter = (ctx, w, h, mode) => {
  const p = PALETTES[mode];
  return paintSky(ctx, w, h, p.sky, { night: mode === "night", streak: p.streak, seed: 11, moon: { x: w * 0.9, y: h * 0.2 } });
};

/* Twice the stage wide: the left half is painted, the right half is a copy, and the
   strip slides left by half its width forever. */
function* paintHeroFar(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const W = w / 2, H = h / FAR.height;
  ctx.save();
  ctx.translate(0, -H * FAR.top);
  yield* paintFarClouds(ctx, W, H, PALETTES[mode], H * HORIZON);
  ctx.restore();
  const c = ctx.canvas;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(c, 0, 0, c.width / 2, c.height, c.width / 2, 0, c.width / 2, c.height);
  ctx.restore();
}

/* The bank on the horizon, and under it a sea of cloud tops that the meadow hides at
   first and uncovers as the ground falls away during lift-off. */
function* paintHeroBank(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], H = h / BANK.height, hz = H * HORIZON;
  ctx.save();
  ctx.translate(0, -H * BANK.top);
  ctx.fillStyle = gradient(ctx, hz - 4, H * 1.0, [[0, p.cloud.body], [1, p.cloud.shade]]);
  ctx.fillRect(0, hz - 4, w, H - hz + 8);
  const r = rng(61);
  for (let row = 0; row < 3; row++) {
    const y = hz + H * (0.06 + row * 0.09), ch = H * (0.08 + row * 0.04);
    for (let x = -w * 0.1; x < w * 1.1; x += w * (0.22 + r() * 0.1)) cloud(ctx, x, y, w * (0.28 + r() * 0.12), ch, r, p.cloud);
    yield;
  }
  yield* paintCloudBank(ctx, w, H, p, hz);
  ctx.restore();
}

function* paintHeroGround(ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode): PaintJob {
  yield* paintMeadow(ctx, 0, 0, w, h, PALETTES[mode], { density: 0.03, seed: 77 });
}

const heroGrass: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 99, { top: (0.8 - GRASS.top) / GRASS.height, bottom: (1.02 - GRASS.top) / GRASS.height }, 1 / GRASS.height);
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Lift-off: scroll writes one CSS variable; every layer moves by its own share of it.
  useScrollFrame(
    () => {
      const s = section.current, st = stage.current;
      if (!s || !st) return;
      const lift = progress(window.scrollY, s.offsetTop, (LIFTOFF.liftVh / 100) * window.innerHeight);
      st.style.setProperty("--lift", lift.toFixed(4));
    },
    !reduced,
  );

  const kicker = `Computer Science · ${profile.affiliation.split(" (")[0]}`;

  return (
    <section id="hero" ref={section} className="relative h-[130svh] md:h-[180svh]">
      <div
        ref={stage}
        className="sticky top-0 h-svh min-h-[560px] overflow-hidden [--lift:0]"
        style={{
          // the first frame: shows instantly while the painted layers are made
          background:
            "linear-gradient(#2878a3 0%, #3a8db2 25%, #8fc8e0 41%, #d9ebf0 51%, #eedee1 72%, #d4e28e 72.2%, #a9d159 82%, #6aa15f 100%)",
        }}
      >
        <div className="absolute inset-0 hidden bg-[linear-gradient(#0d1834_0%,#1b2f5e_25%,#34497f_42%,#5b5f93_52%,#77709d_72%,#3f5b63_72.2%,#2e4a4d_82%,#1c3034_100%)] dark:block" />
        <PaintedLayers id="hero-sky" paint={paintHeroSky} className="inset-0" />
        <div className="drift absolute left-0 w-[200%]" style={{ top: `${FAR.top * 100}%`, height: `${FAR.height * 100}%` }}>
          <PaintedLayers id="hero-far" paint={paintHeroFar} className="inset-0" />
        </div>
        <Birds className="inset-x-0 top-[18%] h-[10%]" />
        <PaintedLayers
          id="hero-bank"
          paint={paintHeroBank}
          className="inset-x-0 will-change-transform"
          style={{ top: `${BANK.top * 100}%`, height: `${BANK.height * 100}%`, transform: "translateY(calc(var(--lift) * 18svh))" }}
        />

        {/* the flying house: right of the copy on desktop, above it on a phone */}
        <div
          className="absolute left-1/2 top-[7svh] w-[min(62vw,25svh)] -translate-x-1/2 md:left-[52vw] md:top-[8svh] md:w-[min(36vw,47svh)] md:translate-x-0"
        >
          <div style={{ transform: "translateY(calc(var(--lift) * -6svh)) scale(calc(1 - var(--lift) * 0.12))" }}>
            <Island id="hero-island" variant="flying" className="bob w-full" />
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 will-change-transform" style={{ top: `${HORIZON * 100}%`, transform: "translateY(calc(var(--lift) * 60svh))" }}>
          <PaintedLayers id="hero-ground" paint={paintHeroGround} className="inset-0" />
        </div>
        <LiveCanvas
          make={heroGrass}
          className="inset-x-0 w-full will-change-transform"
          style={{ top: `${GRASS.top * 100}%`, height: `${GRASS.height * 100}%`, transform: "translateY(calc(var(--lift) * 60svh))" }}
        />
        <Fireflies className="inset-x-0 bottom-0 top-[55%]" />

        <div
          className="absolute inset-x-6 bottom-[24%] z-10 md:bottom-auto md:left-[max(6vw,24px)] md:right-auto md:top-[15%] md:max-w-[min(40rem,48vw)]"
          style={{ opacity: "calc(1 - var(--lift) * 1.8)", transform: "translateY(calc(var(--lift) * -10svh))" }}
        >
          {/* a soft patch of deeper sky behind the copy, so passing clouds never cost contrast */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-[18%] -inset-y-[20%] -z-10 bg-[radial-gradient(closest-side,rgb(32_98_140/0.55),rgb(32_98_140/0))] blur-[30px] dark:bg-[radial-gradient(closest-side,rgb(13_24_52/0.6),rgb(13_24_52/0))]"
          />
          <p className="on-sky font-mono text-[13px] font-medium uppercase tracking-[0.06em] text-on-sky-soft">{kicker}</p>
          <h1 className="on-sky font-display mt-3.5 text-[44px] font-medium leading-none tracking-[-0.025em] md:text-[clamp(48px,6.4vw,92px)]">
            {profile.name}
          </h1>
          <p className="on-sky mt-5 max-w-[34ch] text-[17px] leading-relaxed text-on-sky-soft md:text-[clamp(17px,1.4vw,20px)]">
            {profile.tagline}
          </p>
          <div className="mt-7 flex flex-wrap gap-3.5">
            <a
              href="#projects"
              className="flex items-center gap-2 rounded-full bg-surface px-6 py-3.5 text-base font-semibold text-ink shadow-[0_12px_30px_rgb(34_64_83/0.25)] transition-transform duration-300 hover:-translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-on-sky-soft"
            >
              View projects
              <ArrowRight size={16} weight="bold" />
            </a>
            <a
              href={profile.cvUrl}
              download
              className="on-sky flex items-center gap-2 rounded-full px-6 py-3.5 text-base font-semibold shadow-[inset_0_0_0_1.5px_rgb(254_255_249/0.7)] transition-transform duration-300 hover:-translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-on-sky-soft"
            >
              <DownloadSimple size={16} weight="bold" />
              Download CV
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
