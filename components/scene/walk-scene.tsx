"use client";

import { cloud, dab, drawGrass, gradient, grain, paintCloudBank, paintSky, seedGrass, softDab } from "@/lib/paint/brushes";
import { rng, type PaintJob } from "@/lib/paint/core";
import { PALETTES, type Mode, type Stops } from "@/lib/paint/palettes";
import { depthAt, lanternGap, lanternScale, pathHalf, pathX, stopY, WALK } from "@/lib/scene/walk";
import { PaintedLayers } from "./painted-layers";
import { Birds, Fireflies } from "./ambient";
import { LiveCanvas, type LiveMaker } from "./live-canvas";

type Ctx = CanvasRenderingContext2D;

/* The valley's own colours. Far things take on the haze (lighter, bluer, softer), which
   is most of what makes the distance read. */
const VALLEY: Record<Mode, {
  far: [string, string]; mid: [string, string]; hills: [string, string];
  ground: Stops; swell: [string, string]; path: { edge: string; body: string; worn: string };
  tree: { shade: string; body: string; lit: string; trunk: string }; post: string; lamp: string;
  house: { wall: string; side: string; roofs: string[]; window: string }; rock: [string, string];
}> = {
  day: {
    far: ["#9db8d6", "#d3dfea"],
    mid: ["#7b9fbf", "#b2c8d8"],
    hills: ["#86b06c", "#b9d18f"],
    ground: [[0, "#b9d49a"], [0.12, "#b4d46f"], [0.45, "#a2cb57"], [1, "#6f9f4f"]],
    swell: ["#a9c98c", "#5e9a44"],
    path: { edge: "#c4a06f", body: "#e6cf9f", worn: "#f3e4c0" },
    tree: { shade: "#3f6a44", body: "#5f9356", lit: "#9cc85a", trunk: "#6b4a39" },
    post: "#5b3f31",
    lamp: "#ffd77a",
    house: { wall: "#f3e6cf", side: "#d9c3a3", roofs: ["#c8553d", "#3f7f8c", "#b4694a"], window: "#4a5a6a" },
    rock: ["#a7a99a", "#7d8076"],
  },
  night: {
    far: ["#3a4677", "#56608f"],
    mid: ["#2d3a66", "#465582"],
    hills: ["#2a4644", "#3d5a5c"],
    ground: [[0, "#4a5784"], [0.12, "#34514f"], [0.45, "#2a4644"], [1, "#1c3034"]],
    swell: ["#52608c", "#24403d"],
    path: { edge: "#5d5a7c", body: "#7d7a9c", worn: "#9a97b9" },
    tree: { shade: "#16282b", body: "#24403d", lit: "#3f6158", trunk: "#2a2230" },
    post: "#2a2230",
    lamp: "#ffd98a",
    house: { wall: "#8a88ad", side: "#6c6a92", roofs: ["#5c3f5a", "#2f4a63", "#57405a"], window: "#ffd27a" },
    rock: ["#5d6080", "#43465f"],
  },
};

/** A mountain range: a ridge of a few soft peaks, filled top to base, lit along the
    crest and fading into the haze at its foot. */
function ridge(ctx: Ctx, w: number, base: number, height: number, seed: number, [top, foot]: [string, string], haze: string) {
  const r = rng(seed);
  const peaks = Array.from({ length: 4 + ((r() * 3) | 0) }, () => ({ x: r() * w, h: (0.45 + r() * 0.55) * height, s: w * (0.08 + r() * 0.14) }));
  const shape = new Path2D();
  shape.moveTo(-10, base + 30);
  let crest = base;
  for (let x = -10; x <= w + 10; x += 6) {
    let y = 0;
    for (const p of peaks) y = Math.max(y, p.h * Math.exp(-(((x - p.x) / p.s) ** 2)));
    y += height * 0.12 * (Math.sin(x * 0.013 + seed) * 0.5 + Math.sin(x * 0.041 + seed * 2) * 0.3);
    crest = base - Math.max(height * 0.08, y);
    shape.lineTo(x, crest);
  }
  shape.lineTo(w + 10, base + 30);
  shape.closePath();
  ctx.globalAlpha = 1;
  ctx.fillStyle = gradient(ctx, base - height, base + 30, [[0, top], [1, foot]]);
  ctx.fill(shape);
  ctx.save();
  ctx.clip(shape);
  for (const p of peaks) softDab(ctx, p.x - p.s * 0.2, base - p.h * 0.75, p.s * 0.45, p.h * 0.3, foot, 0.35, -0.5);
  ctx.fillStyle = gradient(ctx, base - height * 0.4, base + 30, [[0, `rgba(${haze},0)`], [1, `rgba(${haze},.85)`]]);
  ctx.fillRect(0, base - height, w, height + 40);
  ctx.restore();
}

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** hex a → b at t, then lightened (k > 0) or darkened (k < 0). */
function tone(a: string, b: string, t: number, k = 0) {
  const A = rgb(a), B = rgb(b);
  const c = A.map((v, i) => v + (B[i]! - v) * t).map((v) => (k > 0 ? v + (255 - v) * k : v * (1 + k)));
  return `rgb(${c.map((v) => Math.round(v)).join(",")})`;
}

/** A stand of trees along a line: one canopy built from many small dabs, dark in its
    depths, lit on the upper left, with the odd trunk showing beneath. size is a tree's
    height at that depth. */
function grove(ctx: Ctx, x0: number, x1: number, y: number, size: number, r: () => number, t: (typeof VALLEY)["day"]["tree"], trunks = true) {
  const s = size, step = Math.max(2, s * 0.32);
  softDab(ctx, (x0 + x1) / 2, y + s * 0.03, (x1 - x0) / 2 + s * 0.3, s * 0.08, t.shade, 0.4);
  if (trunks && s > 26) for (let x = x0; x <= x1; x += s * (0.5 + r() * 0.6)) dab(ctx, x, y - s * 0.18, s * 0.035, s * 0.2, t.trunk, 0.9);
  const crowns: [number, number, number][] = [];
  for (let x = x0; x <= x1; x += step) crowns.push([x + (r() - 0.5) * step, y - s * (0.5 + r() * 0.25), s * (0.32 + r() * 0.16)]);
  const leaf = Math.max(1, s * 0.055), lit = tone(t.body, t.lit, 0.55);
  for (const [cx, cy, cr] of crowns) {
    for (let i = 0, k = Math.round(cr / leaf) * 5; i < k; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * cr;
      dab(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85 + cr * 0.25, leaf * 1.3, leaf, t.shade, 0.9, a);
    }
  }
  for (const [cx, cy, cr] of crowns) {
    for (let i = 0, k = Math.round(cr / leaf) * 4; i < k; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * cr * 0.8;
      dab(ctx, cx - cr * 0.12 + Math.cos(a) * d, cy - cr * 0.1 + Math.sin(a) * d * 0.8, leaf * 1.2, leaf * 0.9, t.body, 0.9, a);
    }
  }
  for (const [cx, cy, cr] of crowns) {
    for (let i = 0, k = Math.round(cr / leaf) * 2; i < k; i++) {
      const a = Math.PI * (1.05 + r() * 0.6), d = (0.35 + r() * 0.55) * cr;
      dab(ctx, cx - cr * 0.1 + Math.cos(a) * d * 0.8, cy - cr * 0.15 + Math.sin(a) * d * 0.7, leaf, leaf * 0.75, lit, 0.85, a);
    }
  }
}

/** A small farmhouse: lit front, shaded side, a pitched roof and a chimney. */
function house(ctx: Ctx, x: number, y: number, s: number, r: () => number, v: (typeof VALLEY)["day"], night: boolean) {
  const w = s, hgt = s * 0.55, side = s * 0.45, roof = v.house.roofs[(r() * v.house.roofs.length) | 0]!;
  softDab(ctx, x + side * 0.3, y + 1, (w + side) * 0.6, s * 0.08, v.tree.shade, 0.4);
  ctx.globalAlpha = 1;
  ctx.fillStyle = v.house.wall;
  ctx.fillRect(x - w / 2, y - hgt, w, hgt);
  ctx.fillStyle = v.house.side;
  ctx.fillRect(x + w / 2, y - hgt, side, hgt);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - s * 0.06, y - hgt);
  ctx.lineTo(x, y - hgt - s * 0.42);
  ctx.lineTo(x + w / 2 + s * 0.06, y - hgt);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.moveTo(x, y - hgt - s * 0.42);
  ctx.lineTo(x + side + s * 0.04, y - hgt - s * 0.42);
  ctx.lineTo(x + w / 2 + side + s * 0.04, y - hgt);
  ctx.lineTo(x + w / 2 + s * 0.06, y - hgt);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = v.post;
  ctx.fillRect(x + side * 0.4, y - hgt - s * 0.5, s * 0.08, s * 0.2);
  if (s > 10) {
    ctx.fillStyle = v.house.window;
    ctx.fillRect(x - w * 0.28, y - hgt * 0.62, w * 0.16, hgt * 0.28);
    ctx.fillRect(x + w * 0.12, y - hgt * 0.62, w * 0.16, hgt * 0.28);
    if (night) softDab(ctx, x, y - hgt * 0.5, w * 0.6, hgt * 0.5, "#ffd27a", 0.25);
  }
}

/** A run of post-and-rail fence, sized by depth as it goes. */
function fence(ctx: Ctx, pts: [number, number, number][], color: string) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 0; i < pts.length; i++) {
    const [x, y, s] = pts[i]!;
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = Math.max(0.8, s * 3);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - s * 26);
    ctx.stroke();
    const nx = pts[i + 1];
    if (!nx) continue;
    ctx.lineWidth = Math.max(0.6, s * 1.8);
    for (const k of [0.45, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 26 * k);
      ctx.lineTo(nx[0], nx[1] - nx[2] * 26 * k);
      ctx.stroke();
    }
  }
}

/** A lantern post by the path: what marks each stop. */
function lantern(ctx: Ctx, x: number, y: number, s: number, v: (typeof VALLEY)["day"], night: boolean) {
  const h = 70 * s, pw = Math.max(1.2, 5 * s);
  softDab(ctx, x + pw, y + 1, pw * 3, pw * 0.7, v.tree.shade, 0.35);
  dab(ctx, x, y - h / 2, pw / 2, h / 2, v.post, 1);
  dab(ctx, x, y - h - pw * 1.2, pw * 1.6, pw * 0.5, v.post, 1);
  const glow = ctx.createRadialGradient(x, y - h + pw * 0.6, 0, x, y - h + pw * 0.6, pw * (night ? 9 : 5));
  glow.addColorStop(0, night ? "rgba(255,214,120,.55)" : "rgba(255,226,150,.35)");
  glow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = glow;
  ctx.fillRect(x - pw * 10, y - h - pw * 10, pw * 20, pw * 20);
  dab(ctx, x, y - h + pw * 0.6, pw * 1.1, pw * 1.4, v.lamp, 1);
  dab(ctx, x - pw * 0.3, y - h + pw * 0.2, pw * 0.4, pw * 0.5, "#fff6d6", 0.9);
}

/* seed 0 is the Experience valley; any other gives another valley along the same walk */
function makeWalk(n: number, seed = 0) {
  return function* paintWalk(ctx: Ctx, w: number, h: number, mode: Mode): PaintJob {
    const p = PALETTES[mode], v = VALLEY[mode], night = mode === "night", hz = WALK.horizon;
    const r = rng(311 + seed);
    const ref = Math.min(h, 1000); // clouds and sky are sized for a screen, not for the section

    // sky, with the cloud bank sitting on the far range
    const sky = p.sky.map(([o, c]) => [Math.min(1, o / 0.74), c] as [number, string]);
    yield* paintSky(ctx, w, hz + 4, sky, { night, streak: p.streak, seed: 31 + seed, moon: seed ? undefined : { x: w * 0.82, y: WALK.horizon - 380 } });
    yield* paintCloudBank(ctx, w, ref, p, hz - 70, 33);
    // The small clouds and the birds drift over this sky on layers of their own (WalkSky).
    // They used to be painted here; their draws still run, clipped to nothing, so the
    // random layout of everything below (swells, groves, houses) stays as it was.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 0, 0);
    ctx.clip();
    for (let i = 0; i < 3; i++) cloud(ctx, w * (0.55 + i * 0.17 + r() * 0.05), hz - 300 + r() * 80, w * (0.12 + r() * 0.08), 60 + r() * 40, r, p.cloudFar);
    ctx.restore();
    if (!night) for (let i = 0; i < 7 * 3; i++) r();
    yield;

    // three ranges, far to near, each less hazy than the last
    ridge(ctx, w, hz - 4, 150, 7 + seed, v.far, p.haze);
    ridge(ctx, w, hz + 2, 100, 19 + seed, v.mid, p.haze);
    yield;
    ridge(ctx, w, hz + 10, 45, 23 + seed, v.hills, p.haze);
    yield;

    // the ground: hazy by the horizon, deep green at your feet, rolling in swells that
    // crowd together toward the horizon as real ground does
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient(ctx, hz + 6, h, v.ground);
    ctx.fillRect(0, hz + 6, w, h - hz - 6);
    const swells = 12, crests: { y: number; f: (x: number) => number }[] = [];
    for (let k = 0; k < swells; k++) {
      const base = hz + 10 + (h - hz) * Math.pow(k / swells, 1.55), d = depthAt(base, h), amp = 4 + d * 70, ph = r() * 6, fr = (1.5 + r() * 2) / w;
      crests.push({ y: base, f: (x) => base + Math.sin(x * fr * Math.PI * 2 + ph) * amp + Math.sin(x * fr * 5.3 + ph * 2) * amp * 0.3 });
    }
    for (let k = 0; k < swells; k++) {
      const c = crests[k]!, next = crests[k + 1]?.y ?? h + 40, d = depthAt(c.y, h), band = new Path2D();
      band.moveTo(-10, h + 40);
      for (let x = -10; x <= w + 10; x += 8) band.lineTo(x, c.f(x));
      band.lineTo(w + 10, h + 40);
      band.closePath();
      // each swell catches the light on its crest and darkens into the dip behind the next
      const light = k % 2 ? 0.05 : -0.02, t = Math.pow(d, 0.7);
      ctx.globalAlpha = 1;
      ctx.fillStyle = gradient(ctx, c.y - 70 * d, next + 20, [[0, tone(v.swell[0], v.swell[1], t, light + 0.12)], [0.3, tone(v.swell[0], v.swell[1], t, light)], [1, tone(v.swell[0], v.swell[1], Math.min(1, t + 0.12), light - 0.16)]]);
      ctx.fill(band);
    }
    yield;
    // light and shade lying across the field: sun between clouds
    for (let i = 0; i < 70; i++) {
      const y = hz + 20 + r() * (h - hz), d = depthAt(y, h), rx = 60 + d * 420;
      softDab(ctx, r() * w, y, rx, rx * (0.08 + 0.12 * d), r() < 0.5 ? v.tree.shade : "#f4f1c8", 0.1 + r() * 0.06);
    }
    yield;
    // patches of flowers, one colour to a patch, flattened by the low angle
    for (let i = 0; i < 420; i++) {
      const y = hz + 12 + r() * (h - hz), d = depthAt(y, h), R = 10 + d * 130, cx = r() * w;
      const col = p.flowers[r() < 0.45 ? 1 : (r() * p.flowers.length) | 0]!;
      softDab(ctx, cx, y, R * 0.9, R * (0.12 + 0.14 * d), col, 0.1);
      for (let j = 0, k = 8 + d * 46; j < k; j++) {
        const a = r() * Math.PI * 2, q = Math.sqrt(r()), s2 = 0.4 + d * 2.6 * (0.6 + r() * 0.6);
        dab(ctx, cx + Math.cos(a) * q * R, y + Math.sin(a) * q * R * (0.15 + 0.15 * d), s2, s2 * 0.7, r() < 0.15 ? "#fefff9" : col, 0.75 + r() * 0.25, r());
      }
    }
    yield;
    const marks = Math.round(w * (h - hz) * 0.009);
    for (let i = 0; i < marks; i++) {
      const y = hz + 8 + r() * (h - hz), d = depthAt(y, h), s = 0.25 + d * 3, x = r() * w;
      if (r() < 0.88) {
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = p.grass[(r() * 4) | 0];
        ctx.lineWidth = 0.4 + d * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (r() - 0.5) * s * 2, y - s * 2.8);
        ctx.stroke();
      } else dab(ctx, x, y, s * 1.1, s * 0.65, p.flowers[(r() * p.flowers.length) | 0], 0.55 + r() * 0.35, (r() - 0.5) * 0.6);
      if (i % 500 === 499) yield;
    }
    // hedgerows and groves along the crests of the swells (not where the path runs)
    for (let k = 1; k < swells; k++) {
      const c = crests[k]!, d = depthAt(c.y, h), size = 8 + d * 200;
      for (let x = -40; x < w + 40; ) {
        const len = size * (1 + r() * 5), gap = size * (0.5 + r() * 2.5);
        const cx = pathX(depthAt(c.y, h), n) * w, room = pathHalf(d, w) + size * 0.6;
        if (r() < 0.85 && (x + len < cx - room || x > cx + room)) grove(ctx, x, x + len, c.f(x + len / 2) + 2, size * (0.8 + r() * 0.4), r, v.tree, k > 3);
        x += len + gap;
      }
      if (k % 2) yield;
    }
    // farmhouses dotted over the middle distance, never on the path
    for (let i = 0, placed = 0; i < 40 && placed < 7; i++) {
      const k = 2 + ((r() * (swells - 5)) | 0), c = crests[k]!, d = depthAt(c.y, h), x = 40 + r() * (w - 80);
      const cx = pathX(d, n) * w;
      if (Math.abs(x - cx) < pathHalf(d, w) + 40 + d * 120) continue;
      house(ctx, x, c.f(x) + 6 + d * 20, 10 + d * 110, r, v, night);
      grove(ctx, x + (r() < 0.5 ? -1 : 1) * (14 + d * 110), x + (r() < 0.5 ? -1 : 1) * (14 + d * 110) + 10 + d * 80, c.f(x) + 8 + d * 20, 10 + d * 130, r, v.tree);
      placed++;
    }
    yield;
    // a thin haze lying on the far meadow
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient(ctx, hz, hz + 140, [[0, `rgba(${p.haze},.55)`], [1, `rgba(${p.haze},0)`]]);
    ctx.fillRect(0, hz, w, 140);
    yield;

    // the path, from a thread at the horizon to a wide track at your feet
    const L: [number, number][] = [], R: [number, number][] = [];
    for (let y = hz + 14; y <= h + 4; y += 3) {
      const d = depthAt(y, h), cx = pathX(d, n) * w, hw = pathHalf(d, w);
      L.push([cx - hw, y]);
      R.push([cx + hw, y]);
    }
    const track = new Path2D();
    track.moveTo(...L[0]!);
    for (const pt of L) track.lineTo(...pt);
    for (const pt of R.reverse()) track.lineTo(...pt);
    track.closePath();
    ctx.fillStyle = v.path.body;
    ctx.globalAlpha = 1;
    ctx.fill(track);
    ctx.save();
    ctx.clip(track);
    for (let y = hz + 14; y <= h; y += 5) {
      const d = depthAt(y, h), cx = pathX(d, n) * w, hw = pathHalf(d, w);
      softDab(ctx, cx - hw, y, 2 + hw * 0.35, 1 + d * 6, v.path.edge, 0.55);
      softDab(ctx, cx + hw, y, 2 + hw * 0.35, 1 + d * 6, v.path.edge, 0.55);
      softDab(ctx, cx + (r() - 0.5) * hw * 0.3, y, hw * 0.4, 1 + d * 5, v.path.worn, 0.5);
      if (r() < 0.5) dab(ctx, cx + (r() - 0.5) * hw * 1.6, y + r() * 4, 0.5 + d * 3, 0.3 + d * 2, v.path.edge, 0.6);
    }
    ctx.restore();
    // grass spilling over the path's edges
    for (let y = hz + 14; y <= h; y += 4) {
      const d = depthAt(y, h), cx = pathX(d, n) * w, hw = pathHalf(d, w), s = 0.4 + d * 3;
      for (const side of [-1, 1]) {
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = p.grass[(r() * 4) | 0];
        ctx.lineWidth = 0.5 + d * 1.2;
        ctx.beginPath();
        const x = cx + side * (hw + (r() - 0.6) * s * 3);
        ctx.moveTo(x, y);
        ctx.lineTo(x - side * r() * s * 2, y - s * 3);
        ctx.stroke();
      }
    }
    // a fence along the path's outer side for stretches, and stones by its edge
    for (let k = 0; k < 4; k++) {
      const y0 = hz + 40 + (h - hz) * (0.12 + k * 0.22), y1 = y0 + (h - hz) * 0.12, side = k % 2 ? 1 : -1, pts: [number, number, number][] = [];
      for (let y = y0; y < Math.min(y1, h); y += 4 + depthAt(y, h) * 46) {
        const d = depthAt(y, h);
        pts.push([pathX(d, n) * w + side * (pathHalf(d, w) + 10 + d * 70), y, 0.25 + d * 1.6]);
      }
      fence(ctx, pts, v.post);
    }
    for (let i = 0; i < 18; i++) {
      const y = hz + 30 + r() * (h - hz), d = depthAt(y, h), side = r() < 0.5 ? -1 : 1, s2 = 1 + d * 12 * (0.5 + r());
      const x = pathX(d, n) * w + side * (pathHalf(d, w) + r() * 30 * (0.3 + d));
      dab(ctx, x, y, s2, s2 * 0.6, v.rock[1], 0.95);
      dab(ctx, x - s2 * 0.2, y - s2 * 0.2, s2 * 0.7, s2 * 0.4, v.rock[0], 0.95);
    }
    yield;

    // a lantern at every stop, on the path's edge on the card's side
    for (let i = 0; i < n; i++) {
      const y = stopY(i, n, h), d = depthAt(y, h), cx = pathX(d, n), hw = pathHalf(d, w);
      const side = cx > 0.5 ? -1 : 1;
      lantern(ctx, cx * w + side * (hw + lanternGap(d)), y, lanternScale(d), v, night);
    }
    ctx.globalAlpha = 1;
    grain(ctx, w, h, 0.06);
    yield;
  };
}

/* Where the Projects section meets this sky: a wash of far-cloud tone and a row of whole
   clouds across the join, as Contact does. */
function* paintMist(ctx: Ctx, w: number, h: number, mode: Mode): PaintJob {
  const at = 120, p = PALETTES[mode], r = rng(733), body = p.cloudFar.body;
  const clear = `rgba(${parseInt(body.slice(1, 3), 16)},${parseInt(body.slice(3, 5), 16)},${parseInt(body.slice(5, 7), 16)},0)`;
  ctx.fillStyle = gradient(ctx, 0, h, [[0, clear], [(at - 70) / h, clear], [(at + 10) / h, body], [(at + 50) / h, body], [(at + 170) / h, clear], [1, clear]]);
  ctx.fillRect(0, 0, w, h);
  for (let x = -w * 0.08; x < w * 1.1; x += w * (0.16 + r() * 0.06)) cloud(ctx, x, at - 4 + r() * 18, w * (0.26 + r() * 0.1), 140, r, p.cloudFar);
  yield;
}

const walks = new Map<string, ReturnType<typeof makeWalk>>();
export function WalkBackdrop({ stops, seed = 0 }: { stops: number; seed?: number }) {
  const key = `${stops}:${seed}`;
  let paint = walks.get(key);
  if (!paint) walks.set(key, (paint = makeWalk(stops, seed)));
  // the top fades out, so the section above runs on under the row of clouds on the join
  const fade = "linear-gradient(transparent 20px, black 150px)";
  return <PaintedLayers id={seed ? `walk-${seed}` : "walk"} paint={paint} className="inset-0" style={{ maskImage: fade, WebkitMaskImage: fade }} />;
}

/* The drifting clouds: a strip twice the section wide, the left half painted (clouds
   that run off one edge come back on the other) and the right half a copy, sliding left
   by half its width forever, as the hero's do. */
const DRIFT = { top: WALK.horizon - 380, height: 320 };
function* paintDrift(ctx: Ctx, w: number, h: number, mode: Mode): PaintJob {
  const p = PALETTES[mode], W = w / 2, r = rng(419);
  for (let i = 0; i < 7; i++) {
    const x = (i + r() * 0.6) * (W / 7), y = h * (0.28 + r() * 0.36), cw = W * (0.08 + r() * 0.09), ch = 46 + r() * 40;
    const s = (r() * 1e6) | 0;
    for (const off of [0, -W, W]) cloud(ctx, x + off, y, cw, ch, rng(s), p.cloudFar);
    yield;
  }
  const c = ctx.canvas;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(c, 0, 0, c.width / 2, c.height, c.width / 2, 0, c.width / 2, c.height);
  ctx.restore();
}

/* The sky's life: drifting clouds and birds by day, fireflies over the meadow by night.
   All CSS animation, so none of it costs a frame of script. The clouds fade out over the
   left, where the heading sits, so its light letters never land on a light cloud. */
export function WalkSky({ id = "walk" }: { id?: string }) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 overflow-hidden"
        style={{
          top: DRIFT.top,
          height: DRIFT.height,
          maskImage: "linear-gradient(to right, transparent 26%, black 54%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 26%, black 54%)",
        }}
      >
        <div className="drift absolute inset-y-0 left-0 w-[200%]">
          <PaintedLayers id={`${id}-drift`} paint={paintDrift} className="inset-0" />
        </div>
      </div>
      <Birds className="inset-x-0" style={{ top: WALK.horizon - 150, height: 60 }} />
      <Fireflies count={26} seed={41} className="inset-x-0 bottom-0 z-[1]" style={{ top: WALK.horizon + 60 }} />
    </>
  );
}

export function WalkMist({ id = "walk" }: { id?: string }) {
  return <PaintedLayers id={`${id}-mist`} paint={paintMist} className="inset-x-0 top-0 z-[1]" style={{ height: 340 }} />;
}

const grass: LiveMaker = (w, h) => {
  const g = seedGrass(w, h, 727, { top: 0.4, bottom: 1.05 }, 1.3);
  return (ctx, t, mode) => drawGrass(ctx, g, t, PALETTES[mode], mode === "night");
};
export function WalkGrass() {
  return <LiveCanvas make={grass} className="inset-x-0 bottom-0 h-[150px] w-full" />;
}
