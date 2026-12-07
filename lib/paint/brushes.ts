/* Brushes for the painted layers. Every painter that does real work is a generator: it
   yields between costly parts so the paint queue can spread it over idle time. */

import { rng, type PaintJob } from "./core";
import type { CloudTones, ScenePalette, Stops } from "./palettes";

type Ctx = CanvasRenderingContext2D;

export function dab(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, alpha: number, rot = 0) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  ctx.fill();
}

/* A soft-edged dab: a radial gradient from the colour to the same colour at zero alpha.
   It stands in for a blurred dab. Canvas filters (ctx.filter = blur) make every single
   draw a separate offscreen pass on the GPU, and a few hundred of them queue up enough
   work to stall the page; a gradient fill costs no more than a plain one. */
const clear = new Map<string, string>();
function transparent(color: string) {
  let c = clear.get(color);
  if (!c) {
    const hex = color.replace("#", "");
    const n = parseInt(hex.length === 3 ? hex.split("").map((x) => x + x).join("") : hex, 16);
    c = `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},0)`;
    clear.set(color, c);
  }
  return c;
}
export function softDab(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, alpha: number, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(Math.max(0.1, rx), Math.max(0.1, ry));
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(0.55, color);
  g.addColorStop(1, transparent(color));
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

let grainTile: HTMLCanvasElement | null = null;
function tile() {
  if (grainTile) return grainTile;
  const r = rng(3);
  const n = document.createElement("canvas");
  n.width = n.height = 128;
  const c = n.getContext("2d")!;
  const img = c.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() - 0.5) * 110;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return (grainTile = n);
}

/** Paper grain in overlay, for full-bleed layers: flats never read as screen colour. */
export function grain(ctx: Ctx, w: number, h: number, alpha: number, x = 0, y = 0) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = ctx.createPattern(tile(), "repeat")!;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Grain on painted pixels only, for layers with transparency (overlay would tint the empty box). */
export function grainAtop(ctx: Ctx, w: number, h: number, seed: number, count = 1400) {
  const r = rng(seed);
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  for (let i = 0; i < count; i++) dab(ctx, r() * w, r() * h, 0.6 + r(), 0.6 + r(), r() < 0.5 ? "#000" : "#fff", 0.05);
  ctx.restore();
}

export function gradient(ctx: Ctx, y0: number, y1: number, stops: Stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

/** Brush streaks dragged sideways across the sky. */
export function streaks(ctx: Ctx, w: number, h: number, r: () => number, n: number, color: string) {
  for (let i = 0; i < n; i++) softDab(ctx, r() * w, r() * h, 90 + r() * 210, 9 + r() * 14, color, 0.14 + r() * 0.16, (r() - 0.5) * 0.2);
  ctx.globalAlpha = 1;
}

export function* paintSky(
  ctx: Ctx,
  w: number,
  h: number,
  stops: Stops,
  o: { night: boolean; streak: string; seed: number; moon?: { x: number; y: number }; stars?: number },
): PaintJob {
  const r = rng(o.seed);
  ctx.fillStyle = gradient(ctx, 0, h, stops);
  ctx.fillRect(0, 0, w, h);
  if (o.night) {
    const n = o.stars ?? 260;
    for (let i = 0; i < n; i++) dab(ctx, r() * w, Math.pow(r(), 1.6) * h * 0.7, 0.5 + r() * 1.1, 0.5 + r() * 1.1, r() < 0.15 ? "#ffe9b8" : "#eef2ff", 0.3 + r() * 0.7);
    if (o.moon) {
      const { x, y } = o.moon, mr = Math.min(w, h) * 0.035;
      const glow = ctx.createRadialGradient(x, y, mr * 0.6, x, y, mr * 6);
      glow.addColorStop(0, "rgba(255,240,200,.35)");
      glow.addColorStop(1, "rgba(255,240,200,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = glow;
      ctx.fillRect(x - mr * 6, y - mr * 6, mr * 12, mr * 12);
      dab(ctx, x, y, mr, mr, "#fff6dc", 1);
      dab(ctx, x + mr * 0.3, y - mr * 0.2, mr * 0.25, mr * 0.2, "#efe2bf", 0.5);
      dab(ctx, x - mr * 0.35, y + mr * 0.3, mr * 0.18, mr * 0.14, "#efe2bf", 0.45);
    }
  }
  yield;
  streaks(ctx, w, h * 0.45, r, 12, o.streak);
  yield;
  grain(ctx, w, h, 0.06);
}

/** One cumulus: a single silhouette with a soft flat base, lit cream at the crown,
    the body tone through the middle, the shade tone underneath. */
export function cloud(ctx: Ctx, cx: number, cy: number, w: number, h: number, r: () => number, t: CloudTones) {
  const lobes: [number, number, number][] = [];
  const shape = new Path2D();
  const n = Math.max(6, Math.round(w / 26));
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1), arch = Math.pow(Math.sin(k * Math.PI), 0.8);
    lobes.push([cx - w / 2 + k * w + (r() - 0.5) * 14, cy - arch * h * 0.3 + (r() - 0.5) * h * 0.12, h * (0.16 + 0.3 * arch) * (0.7 + r() * 0.6)]);
  }
  for (let i = 0; i < n; i++) {
    const k = 0.15 + r() * 0.7, arch = Math.sin(k * Math.PI);
    lobes.push([cx - w / 2 + k * w, cy - arch * h * (0.4 + r() * 0.2), h * (0.1 + r() * 0.16)]);
  }
  const top = cy - h * 0.75, bottom = cy + h * 0.14;
  for (const l of lobes) l[2] = Math.max(4, Math.min(l[2], bottom - l[1]));
  for (const [x, y, rad] of lobes) {
    shape.moveTo(x + rad, y);
    shape.arc(x, y, rad, 0, Math.PI * 2);
  }
  // Path2D.roundRect is missing before Safari 16 and Firefox 112; a plain rect reads the same here
  if (shape.roundRect) shape.roundRect(cx - w * 0.47, cy - h * 0.06, w * 0.94, h * 0.2, h * 0.1);
  else shape.rect(cx - w * 0.47, cy - h * 0.06, w * 0.94, h * 0.2);
  // the silhouette, with a thin soft stroke over its edge in place of a blur
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.fillStyle = ctx.strokeStyle = gradient(ctx, top, bottom, [[0, t.lit], [0.45, t.body], [1, t.shade]]);
  ctx.fill(shape);
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2.5;
  ctx.stroke(shape);
  ctx.restore();
  // form: soft light on the upper left of each big lobe, soft shade under it
  ctx.save();
  ctx.clip(shape);
  for (const [x, y, rad] of lobes) {
    if (rad < h * 0.14) continue;
    softDab(ctx, x + rad * 0.25, y + rad * 0.55, rad * 1.05, rad * 0.5, t.shade, 0.4);
    softDab(ctx, x - rad * 0.25, y - rad * 0.45, rad * 0.75, rad * 0.45, t.lit, 0.8, -0.3);
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** Distant clouds along the horizon, painted to wrap so the strip can slide forever. */
export function* paintFarClouds(ctx: Ctx, w: number, h: number, p: ScenePalette, horizon: number, seed = 5): PaintJob {
  const r = rng(seed);
  for (let i = 0; i < 9; i++) {
    // kept low, just above the bank, so they never drift behind the hero copy
    const x = r() * w, y = horizon - h * (0.06 + r() * 0.1), cw = w * (0.12 + r() * 0.14), ch = h * (0.05 + r() * 0.05);
    const s = (r() * 1e6) | 0;
    for (const off of [0, -w, w]) cloud(ctx, x + off, y, cw, ch, rng(s), p.cloudFar);
    yield;
  }
}

/** The big bank sitting on the horizon, and the haze where it meets the field. */
export function* paintCloudBank(ctx: Ctx, w: number, h: number, p: ScenePalette, horizon: number, seed = 21): PaintJob {
  const r = rng(seed);
  cloud(ctx, w * 0.3, horizon - h * 0.05, w * 0.5, h * 0.14, r, p.cloud);
  yield;
  cloud(ctx, w * 0.82, horizon - h * 0.08, w * 0.46, h * 0.2, r, p.cloud);
  yield;
  cloud(ctx, w * 0.02, horizon - h * 0.03, w * 0.3, h * 0.1, r, p.cloudFar);
  const haze = ctx.createLinearGradient(0, horizon - h * 0.07, 0, horizon + 4);
  haze.addColorStop(0, `rgba(${p.haze},0)`);
  haze.addColorStop(1, `rgba(${p.haze},.9)`);
  ctx.globalAlpha = 1;
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - h * 0.07, w, h * 0.07 + 4);
  yield;
}

/** A field: base gradient, broad pink washes, then grass strokes and flower dabs that
    grow toward the viewer. */
export function* paintMeadow(
  ctx: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  p: ScenePalette,
  o: { density: number; seed: number; drifts?: number; base?: Stops },
): PaintJob {
  const r = rng(o.seed);
  ctx.globalAlpha = 1;
  ctx.fillStyle = gradient(ctx, y0, y0 + h, o.base ?? [[0, p.field[0]], [0.35, p.field[1]], [1, p.field[2]]]);
  ctx.fillRect(x0, y0, w, h);
  const drifts = o.drifts ?? 260;
  for (let i = 0; i < drifts; i++) {
    const k = r(), y = y0 + 4 + k * h;
    softDab(ctx, x0 + r() * w, y, 20 + k * 76 + r() * 30, 3 + k * 10, p.flowers[r() < 0.7 ? 1 : 0], 0.32 + r() * 0.2);
  }
  yield;
  const n = Math.round(w * h * o.density);
  for (let i = 0; i < n; i++) {
    const k = Math.pow(r(), 0.9), y = y0 + k * h * 0.9, x = x0 + r() * w, s = 0.5 + k * 2.4;
    if (r() < 0.45) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = p.grass[(r() * 3) | 0];
      ctx.lineWidth = 0.6 + k;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (r() - 0.5) * s * 2, y - s * 2.6);
      ctx.stroke();
    } else dab(ctx, x, y, s * 1.2, s * 0.7, p.flowers[(r() * p.flowers.length) | 0], 0.7 + r() * 0.3, (r() - 0.5) * 0.6);
    if (i % 400 === 399) yield;
  }
  ctx.globalAlpha = 1;
  grain(ctx, w, h, 0.07, x0, y0);
  yield;
}

/* ---------- live grass ---------- */

type Blade = { x: number; y: number; h: number; w: number; c: number; lean: number };
type Bloom = { x: number; y: number; h: number; s: number; c: number; ph: number };
export type Grass = { blades: Blade[]; blooms: Bloom[] };

export function wind(t: number, x: number) {
  return Math.sin(t * 1.5 + x * 0.006) * 0.65 + Math.sin(t * 0.6 + x * 0.0021) * 0.35;
}

/** Clumped, depth-scaled grass: a blade's depth sets where its root sits inside the
    band (far = higher), how tall and how thick it is. band is in fractions of h. */
export function seedGrass(w: number, h: number, seed: number, band: { top: number; bottom: number }, scale = 1): Grass {
  const r = rng(seed), blades: Blade[] = [], blooms: Bloom[] = [];
  const span = band.bottom - band.top;
  for (let i = 0, clumps = Math.round(w / 9); i < clumps; i++) {
    const k = Math.pow(r(), 0.7), cx = r() * w, cy = h * (band.top + k * span), n = 4 + ((r() * 7) | 0);
    for (let j = 0; j < n; j++) {
      blades.push({
        x: cx + (r() - 0.5) * (4 + k * 14),
        y: cy + r() * 3,
        h: h * (0.014 + k * 0.075) * (0.6 + r() * 0.6) * scale,
        w: 0.5 + k * 1.6,
        c: (r() * 4) | 0,
        lean: (j / (n - 1 || 1) - 0.5) * (0.5 + r() * 0.4),
      });
    }
  }
  for (let i = 0; i < w / 14; i++) {
    const k = Math.pow(r(), 0.7);
    blooms.push({ x: r() * w, y: h * (band.top + k * span), h: h * (0.012 + k * 0.06) * (0.7 + r() * 0.7) * scale, s: 1.2 + k * 4, c: (r() * 6) | 0, ph: r() * 6.28 });
  }
  blades.sort((a, b) => a.y - b.y);
  blooms.sort((a, b) => a.y - b.y);
  return { blades, blooms };
}

export function drawGrass(ctx: Ctx, g: Grass, t: number, p: ScenePalette, night: boolean) {
  ctx.lineCap = "round";
  for (let c = 0; c < 4; c++) {
    ctx.strokeStyle = p.grass[c];
    ctx.globalAlpha = 0.95;
    for (const wdt of [0.8, 1.5, 2.3]) {
      ctx.lineWidth = wdt;
      ctx.beginPath();
      for (const b of g.blades) {
        if (b.c !== c || (b.w < 1 ? 0.8 : b.w < 1.6 ? 1.5 : 2.3) !== wdt) continue;
        const sway = (wind(t, b.x) * 0.3 + b.lean) * b.h;
        ctx.moveTo(b.x, b.y);
        ctx.quadraticCurveTo(b.x + sway * 0.25, b.y - b.h * 0.55, b.x + sway, b.y - b.h);
      }
      ctx.stroke();
    }
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = p.grass[1];
  for (const f of g.blooms) {
    const sway = wind(t, f.x) * f.h * 0.3, hx = f.x + sway, hy = f.y - f.h;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo(f.x + sway * 0.3, f.y - f.h * 0.5, hx, hy);
    ctx.stroke();
    ctx.fillStyle = p.flowers[f.c];
    for (let k = 0; k < 5; k++) {
      const a = k * 1.256 + f.ph;
      ctx.beginPath();
      ctx.ellipse(hx + Math.cos(a) * f.s * 0.55, hy + Math.sin(a) * f.s * 0.4, f.s * 0.5, f.s * 0.34, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = night ? "#e8e2a8" : "#f2c84b";
    ctx.beginPath();
    ctx.arc(hx, hy, f.s * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ---------- tiles ----------
   Painted once at a small size and repeated as a background. Every mark that crosses an
   edge is drawn again on the opposite side, so the repeat has no seams. */

function wrapped(size: number, x: number, y: number, reach: number, draw: (x: number, y: number) => void) {
  for (const dx of [0, -size, size]) {
    if (dx && Math.abs(x + dx - size / 2) > size / 2 + reach) continue;
    for (const dy of [0, -size, size]) {
      if (dy && Math.abs(y + dy - size / 2) > size / 2 + reach) continue;
      draw(x + dx, y + dy);
    }
  }
}

/** The meadow seen from above: round clumps of flowers and short grass strokes, on a
    transparent tile that sits over the band's gradient. */
export function* paintMeadowTile(ctx: Ctx, size: number, p: ScenePalette, seed: number): PaintJob {
  const r = rng(seed);
  for (let i = 0; i < Math.round((size * size) / 9000); i++) {
    const x = r() * size, y = r() * size, rad = 10 + r() * 34, col = p.flowers[(r() * p.flowers.length) | 0];
    const petals = Array.from({ length: 14 }, () => [(r() - 0.5) * rad * 2, (r() - 0.5) * rad, 1.4 + r() * 2.4, 1.2 + r() * 2] as const);
    wrapped(size, x, y, rad + 6, (cx, cy) => petals.forEach(([ox, oy, rx, ry]) => dab(ctx, cx + ox, cy + oy, rx, ry, col, 0.75)));
  }
  yield;
  ctx.lineCap = "round";
  for (let i = 0; i < Math.round((size * size) / 1400); i++) {
    const x = r() * size, y = r() * size, a = r() * Math.PI, c = p.grass[(r() * 4) | 0], lw = 1 + r();
    wrapped(size, x, y, 8, (sx, sy) => {
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = c;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 3);
      ctx.stroke();
    });
  }
  ctx.globalAlpha = 1;
}

/** A tile of stars for night skies; empty by day. */
export function* paintStarTile(ctx: Ctx, size: number, night: boolean, seed: number): PaintJob {
  if (!night) return;
  const r = rng(seed);
  for (let i = 0; i < size / 5; i++) dab(ctx, r() * size, r() * size, 0.5 + r() * 0.9, 0.5 + r() * 0.9, r() < 0.15 ? "#ffe9b8" : "#eef2ff", 0.3 + r() * 0.6);
  yield;
}
