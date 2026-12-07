/* The flying house: a cottage, a round tower and a windmill on a floating rock, painted
   in a 400 × 440 design box and scaled to fit. Light comes from the upper left.
   The same painter draws it landed (rock sunk into the meadow) for the contact scene,
   and a bare rock for each project island. */

import { rng, type PaintJob } from "./core";
import { dab, grainAtop } from "./brushes";
import type { Mode } from "./palettes";

type Ctx = CanvasRenderingContext2D;
export type IslandVariant = "flying" | "landed";
export const ISLAND_BOX = { w: 400, h: 440 } as const;
export const ROCK_BOX = { w: 400, h: 280 } as const;

export type IslandAnchors = { chimney: [number, number]; hub: [number, number]; fall: [number, number] | null };

/* Fixed by the layout below, in design-box units. */
export function islandAnchors(variant: IslandVariant): IslandAnchors {
  return { chimney: [242, 58], hub: [312, 120], fall: variant === "flying" ? [356, 232] : null };
}

type Tones = ReturnType<typeof tones>;
function tones(mode: Mode) {
  return mode === "night"
    ? { rockLit: "#5c6fa0", rockMid: "#3a4a7a", rockDark: "#1c2546", rim: "#9aa6d6", grass: ["#2c4b44", "#3b5d52", "#1f3a35"], grassTop: "#4a6b5e", wall: "#8f8db0", wallLit: "#a3a1c4", wallShade: "#56577f", roof: "#7a5a7a", roofDark: "#4d3a5c", tile: ["#856080", "#7a5878", "#8e6a88"], wood: "#4a3b4a", chimney: "#6a4a5a", chimneyCap: "#4d3a5c", flowers: ["#b9a6e8", "#d9d6f2", "#8fa4d6", "#e8e2a8"], moss: "#3f5550", mottle: 0.12 }
    : { rockLit: "#8ec8c8", rockMid: "#56aab4", rockDark: "#224053", rim: "#fff0db", grass: ["#6aa15f", "#8fbf4f", "#4f7a42"], grassTop: "#b9d978", wall: "#ebe1c3", wallLit: "#fbf3dc", wallShade: "#b8a98f", roof: "#e17a66", roofDark: "#b9604f", tile: ["#e17a66", "#d96f5a", "#eb8a72", "#cf6a55"], wood: "#93634d", chimney: "#b9604f", chimneyCap: "#93634d", flowers: ["#f585cf", "#fefff9", "#e6d24a", "#eebbc2"], moss: "#7f9a4a", mottle: 0.45 };
}

/* The underside of a floating rock: a jagged cone, lit on the left, sinking to plum and
   deep teal, with facets, broken ledges and cracks, never a ruled line. */
function* rockUnderside(ctx: Ctx, P: Tones, r: () => number, left: number, right: number, top: number, depth: number, roots: boolean): PaintJob {
  const N = 34, pts: [number, number][] = [], span = right - left;
  for (let i = 0; i <= N; i++) {
    const k = i / N, d = depth * Math.pow(Math.sin(Math.PI * Math.pow(k, 0.9)), 1.25) * (0.86 + r() * 0.28);
    pts.push([left + 4 + k * (span - 8) + (r() - 0.5) * 6, top + d]);
  }
  const rock = new Path2D();
  rock.moveTo(left, top);
  pts.forEach(([x, y]) => rock.lineTo(x, y));
  rock.lineTo(right, top);
  rock.closePath();
  const rg = ctx.createLinearGradient(left + 10, 0, right, 0);
  rg.addColorStop(0, P.rockLit);
  rg.addColorStop(0.45, P.rockMid);
  rg.addColorStop(1, P.rockDark);
  ctx.globalAlpha = 1;
  ctx.fillStyle = rg;
  ctx.fill(rock);
  ctx.save();
  ctx.clip(rock);
  const down = ctx.createLinearGradient(0, top, 0, top + depth);
  down.addColorStop(0, "rgba(100,58,108,0)");
  down.addColorStop(1, "rgba(100,58,108,.65)");
  ctx.fillStyle = down;
  ctx.fillRect(left, top, span, depth + 10);
  ctx.filter = "blur(.6px)";
  const cx = (left + right) / 2;
  for (let i = 0; i < 220 * (span / 336); i++) {
    const x = left + 6 + r() * (span - 12), y = top + 8 + r() * depth * 0.95, lit = 1 - (x - left) / span;
    dab(ctx, x, y, 1.5 + r() * 4, 6 + r() * 14, lit > 0.6 && r() < 0.7 ? P.rim : r() < 0.55 ? P.rockDark : "#643a6c", 0.1 + r() * 0.2, (x - cx) / 900);
  }
  ctx.filter = "none";
  ctx.strokeStyle = P.rockDark;
  ctx.lineCap = "round";
  for (let i = 0; i < 16 * (span / 336); i++) {
    const x = left + 26 + r() * (span - 80), y = top + 14 + r() * depth * 0.75, len = 14 + r() * 40;
    ctx.globalAlpha = 0.25 + r() * 0.25;
    ctx.lineWidth = 0.8 + r() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + (r() - 0.3) * 8, x + len, y + (r() - 0.5) * 10);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = P.rim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(left + 2, top + 2);
  for (let i = 0; i < 10; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
  yield;
  if (!roots) return;
  for (let i = 0; i < 16 * (span / 336); i++) {
    const idx = Math.round((0.15 + r() * 0.7) * N), [x, y] = pts[idx], len = 20 + r() * 60 * (depth / 200);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = r() < 0.5 ? P.grass[2] : "#6b4f3e";
    ctx.lineWidth = 0.8 + r() * 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.bezierCurveTo(x + (r() - 0.5) * 20, y + len * 0.4, x + (r() - 0.5) * 26, y + len * 0.7, x + (r() - 0.5) * 14, y + len);
    ctx.stroke();
    for (let j = 0; j < 4; j++) dab(ctx, x + (r() - 0.5) * 12, y + r() * len, 2 + r() * 2, 1.4 + r(), P.grass[(r() * 3) | 0], 0.85);
  }
}

/* The grassy top: an ellipse of turf with flowers, and tufts hanging over the rim. */
function grassTop(ctx: Ctx, P: Tones, r: () => number, cx: number, cy: number, rx: number, ry: number) {
  const top = new Path2D();
  top.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  const tg = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  tg.addColorStop(0, P.grassTop);
  tg.addColorStop(1, P.grass[2]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = tg;
  ctx.fill(top);
  const n = Math.round(260 * (rx / 174));
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, rr = Math.sqrt(r());
    dab(ctx, cx + Math.cos(a) * (rx - 2) * rr, cy + Math.sin(a) * (ry - 2) * rr, 2 + r() * 3, 1 + r() * 1.5, r() < 0.8 ? P.grass[(r() * 3) | 0] : P.flowers[(r() * 4) | 0], 0.8);
  }
  for (let i = 0; i < n * 0.27; i++) {
    const a = Math.PI * (0.05 + r() * 0.9);
    dab(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + 2 + r() * 6, 3 + r() * 5, 2 + r() * 3, P.grass[(r() * 3) | 0], 0.9);
  }
}

type Win = [number, number, number, number, ("round" | undefined)?];

export function* paintIsland(ctx: Ctx, size: number, mode: Mode, variant: IslandVariant, seed = 41): PaintJob {
  const s = size / ISLAND_BOX.w, r = rng(seed), P = tones(mode), night = mode === "night";
  ctx.save();
  ctx.scale(s, s);

  if (variant === "flying") yield* rockUnderside(ctx, P, r, 30, 370, 214, 200, true);
  else {
    // landed: the rock has sunk into the meadow; only a lip of stone shows under a skirt of grass
    const lip = new Path2D();
    lip.ellipse(200, 226, 180, 26, 0, 0, Math.PI);
    const lg = ctx.createLinearGradient(30, 0, 370, 0);
    lg.addColorStop(0, P.rockLit);
    lg.addColorStop(1, P.rockDark);
    ctx.fillStyle = lg;
    ctx.fill(lip);
    for (let i = 0; i < 140; i++) dab(ctx, 30 + r() * 340, 228 + r() * 18, 3 + r() * 6, 2 + r() * 3, P.grass[(r() * 3) | 0], 0.9);
    yield;
  }
  grassTop(ctx, P, r, 200, 214, 174, 30);
  yield;

  const windows: Win[] = [];
  // tower: a cylinder with a conical roof, shaded across its width
  const tx = 118, tw = 50, tTop = 96, tBase = 206;
  const cyl = ctx.createLinearGradient(tx - tw / 2, 0, tx + tw / 2, 0);
  cyl.addColorStop(0, P.wallLit);
  cyl.addColorStop(0.35, P.wall);
  cyl.addColorStop(1, P.wallShade);
  ctx.fillStyle = cyl;
  ctx.beginPath();
  ctx.moveTo(tx - tw / 2, tTop);
  ctx.lineTo(tx - tw / 2, tBase);
  ctx.ellipse(tx, tBase, tw / 2, 7, 0, Math.PI, 0, true);
  ctx.lineTo(tx + tw / 2, tTop);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.filter = "blur(.8px)";
  for (let i = 0; i < 40; i++) dab(ctx, tx - tw / 2 + r() * tw, tTop + r() * (tBase - tTop), 3 + r() * 5, 2 + r() * 3, r() < 0.5 ? "#e2d3ac" : "#f6eed6", P.mottle);
  ctx.restore();
  windows.push([tx - 4, 136, 12, 20]);
  const cone = ctx.createLinearGradient(tx - 34, 0, tx + 34, 0);
  cone.addColorStop(0, P.tile[2]);
  cone.addColorStop(0.45, P.roof);
  cone.addColorStop(1, P.roofDark);
  ctx.globalAlpha = 1;
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(tx - 34, tTop + 4);
  ctx.lineTo(tx, 30);
  ctx.lineTo(tx + 34, tTop + 4);
  ctx.ellipse(tx, tTop + 4, 34, 8, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = P.roofDark;
  ctx.lineWidth = 0.8;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(tx, 32);
    ctx.lineTo(tx + i * 8, tTop + 4 + 7 * Math.sqrt(Math.max(0, 1 - (i / 4.3) ** 2)));
    ctx.stroke();
  }
  for (let k = 1; k < 6; k++) {
    const yy = 30 + k * 12.5, half = (34 * (yy - 30)) / (tTop + 4 - 30);
    ctx.beginPath();
    ctx.ellipse(tx, yy, half, 1.6 * k, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = P.rim;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(tx - 32, tTop + 3);
  ctx.lineTo(tx - 1, 32);
  ctx.stroke();
  yield;

  // main house: gable end facing us, side wall and roof slope going back to the right
  const gx = 160, gw = 92, eave = 140, base = 210, ridge = 92, depth = 52, rise = 16;
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.wallShade;
  ctx.beginPath();
  ctx.moveTo(gx + gw, eave);
  ctx.lineTo(gx + gw + depth, eave - rise);
  ctx.lineTo(gx + gw + depth, base - rise);
  ctx.lineTo(gx + gw, base);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(100,58,108,.18)";
  ctx.fill();
  windows.push([gx + gw + 18, 166, 14, 16]);
  const wallPath = new Path2D();
  wallPath.moveTo(gx, base);
  wallPath.lineTo(gx, eave);
  wallPath.lineTo(gx + gw / 2, ridge);
  wallPath.lineTo(gx + gw, eave);
  wallPath.lineTo(gx + gw, base);
  wallPath.closePath();
  const wg = ctx.createLinearGradient(gx, 0, gx + gw, 0);
  wg.addColorStop(0, P.wallLit);
  wg.addColorStop(1, P.wall);
  ctx.fillStyle = wg;
  ctx.fill(wallPath);
  ctx.save();
  ctx.clip(wallPath);
  ctx.filter = "blur(1px)";
  for (let i = 0; i < 70; i++) dab(ctx, gx + r() * gw, ridge + r() * (base - ridge), 3 + r() * 7, 2 + r() * 4, ["#f6eed6", "#e2d3ac", "#d9caa4"][(r() * 3) | 0], P.mottle);
  ctx.filter = "none";
  const es = ctx.createLinearGradient(0, ridge, 0, ridge + 40);
  es.addColorStop(0, "rgba(100,58,108,.35)");
  es.addColorStop(1, "rgba(100,58,108,0)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = es;
  ctx.fillRect(gx, ridge, gw, 40);
  ctx.strokeStyle = P.wood;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(gx, eave + 2);
  ctx.lineTo(gx + gw, eave + 2);
  ctx.moveTo(gx + gw / 2, ridge + 4);
  ctx.lineTo(gx + gw / 2, eave + 2);
  ctx.moveTo(gx + 14, eave + 2);
  ctx.lineTo(gx + gw / 2, ridge + 10);
  ctx.lineTo(gx + gw - 14, eave + 2);
  ctx.stroke();
  ctx.restore();
  windows.push([gx + gw / 2 - 8, 108, 16, 16, "round"]);
  const dx = gx + 28, dw = 22, dh = 40;
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.wood;
  ctx.beginPath();
  ctx.moveTo(dx - dw / 2, base);
  ctx.lineTo(dx - dw / 2, base - dh + dw / 2);
  ctx.arc(dx, base - dh + dw / 2, dw / 2, Math.PI, 0);
  ctx.lineTo(dx + dw / 2, base);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(40,24,20,.45)";
  ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(dx - dw / 2 + (i * dw) / 4, base - dh + 6);
    ctx.lineTo(dx - dw / 2 + (i * dw) / 4, base);
    ctx.stroke();
  }
  windows.push([gx + 56, 160, 20, 22]);
  for (let i = 0; i < 18; i++) dab(ctx, gx + 54 + r() * 24, 184 + r() * 4, 1.6 + r() * 1.4, 1.2 + r(), r() < 0.5 ? P.grass[(r() * 3) | 0] : P.flowers[(r() * 4) | 0], 0.95);
  yield;

  // roof slope, tile by tile, shaded as it turns away
  const roof = new Path2D();
  roof.moveTo(gx + gw / 2, ridge - 4);
  roof.lineTo(gx + gw / 2 + depth, ridge - 4 - rise);
  roof.lineTo(gx + gw + depth + 8, eave - rise + 4);
  roof.lineTo(gx + gw + 8, eave + 4);
  roof.closePath();
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.roofDark;
  ctx.fill(roof);
  ctx.save();
  ctx.clip(roof);
  for (let row = 0; row < 14; row++) {
    const k = row / 13, x0 = gx + gw / 2 + (gw / 2 + 8) * k, y0 = ridge - 4 + (eave + 8 - ridge) * k;
    for (let j = 0; j < 12; j++) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = P.tile[(r() * P.tile.length) | 0];
      ctx.beginPath();
      ctx.ellipse(x0 + j * (depth / 10) + (row % 2) * 2.5, y0 - j * (rise / 10), 3.4, 2.6, -0.3, 0, Math.PI);
      ctx.fill();
    }
  }
  const rs = ctx.createLinearGradient(gx + gw / 2, 0, gx + gw + depth, 0);
  rs.addColorStop(0, "rgba(255,240,219,.18)");
  rs.addColorStop(1, "rgba(34,64,83,.32)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = rs;
  ctx.fill(roof);
  ctx.filter = "blur(1px)";
  for (let i = 0; i < 18; i++) dab(ctx, gx + gw / 2 + r() * (gw / 2 + depth), ridge + r() * 40, 2 + r() * 4, 1 + r() * 2, P.moss, 0.45);
  ctx.restore();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = P.roof;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(gx - 6, eave + 6);
  ctx.lineTo(gx + gw / 2, ridge - 6);
  ctx.lineTo(gx + gw + 6, eave + 6);
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = P.rim;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gx - 4, eave + 3);
  ctx.lineTo(gx + gw / 2, ridge - 8);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = P.chimney;
  ctx.fillRect(gx + gw / 2 + 30, ridge - 30, 12, 26);
  ctx.fillStyle = "rgba(34,64,83,.35)";
  ctx.fillRect(gx + gw / 2 + 37, ridge - 30, 5, 26);
  ctx.fillStyle = P.chimneyCap;
  ctx.fillRect(gx + gw / 2 + 28, ridge - 33, 16, 4);

  // windmill: a tapered timber tower; its sails are drawn live
  const mx = 312, mTop = 122, mBase = 210;
  ctx.fillStyle = P.wood;
  ctx.beginPath();
  ctx.moveTo(mx - 14, mBase);
  ctx.lineTo(mx - 7, mTop);
  ctx.lineTo(mx + 7, mTop);
  ctx.lineTo(mx + 14, mBase);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(34,64,83,.35)";
  ctx.beginPath();
  ctx.moveTo(mx + 2, mBase);
  ctx.lineTo(mx + 2, mTop);
  ctx.lineTo(mx + 7, mTop);
  ctx.lineTo(mx + 14, mBase);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(40,24,20,.5)";
  ctx.lineWidth = 1;
  for (let y = mTop + 12; y < mBase; y += 14) {
    ctx.beginPath();
    ctx.moveTo(mx - 12, y);
    ctx.lineTo(mx + 12, y - 10);
    ctx.stroke();
  }
  ctx.fillStyle = P.roof;
  ctx.beginPath();
  ctx.moveTo(mx - 11, mTop + 2);
  ctx.lineTo(mx, mTop - 14);
  ctx.lineTo(mx + 11, mTop + 2);
  ctx.closePath();
  ctx.fill();
  yield;

  // windows: dark glass by day with a sky glint; warm and glowing at night
  for (const [x, y, w0, h0, kind] of windows) {
    const path = new Path2D();
    if (kind === "round") path.ellipse(x + w0 / 2, y + h0 / 2, w0 / 2, h0 / 2, 0, 0, Math.PI * 2);
    else {
      path.moveTo(x, y + h0);
      path.lineTo(x, y + w0 / 2);
      path.arc(x + w0 / 2, y + w0 / 2, w0 / 2, Math.PI, 0);
      path.lineTo(x + w0, y + h0);
      path.closePath();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = night ? "#ffd27a" : "#2f4a57";
    ctx.fill(path);
    ctx.strokeStyle = night ? "#6a4a3a" : "#f6eed6";
    ctx.lineWidth = 1.6;
    ctx.stroke(path);
    ctx.beginPath();
    ctx.moveTo(x + w0 / 2, y + 2);
    ctx.lineTo(x + w0 / 2, y + h0);
    ctx.moveTo(x, y + h0 * 0.55);
    ctx.lineTo(x + w0, y + h0 * 0.55);
    ctx.lineWidth = 1;
    ctx.stroke();
    if (!night) dab(ctx, x + w0 * 0.3, y + h0 * 0.3, w0 * 0.14, h0 * 0.1, "#bfe4f5", 0.6);
    else {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const gl = ctx.createRadialGradient(x + w0 / 2, y + h0 / 2, 1, x + w0 / 2, y + h0 / 2, w0 * 2.4);
      gl.addColorStop(0, "rgba(255,200,110,.55)");
      gl.addColorStop(1, "rgba(255,200,110,0)");
      ctx.fillStyle = gl;
      ctx.fillRect(x - w0 * 2, y - h0 * 2, w0 * 5, h0 * 5);
      ctx.restore();
    }
  }
  // ivy on the tower and the gable corner
  for (const [x0, reach, n] of [[tx - tw / 2 + 4, 90, 120], [gx + 3, 60, 90]] as const) {
    for (let i = 0; i < n; i++) {
      const k = Math.pow(r(), 1.4);
      dab(ctx, x0 + (r() - 0.5) * 14 * (1 - k * 0.5), base - 2 - k * reach, 1.2 + r() * 1.5, 0.8 + r() * 0.9, P.grass[(r() * 3) | 0], 0.9, (r() - 0.5) * 0.8);
    }
  }
  ctx.globalAlpha = 1;
  grainAtop(ctx, ISLAND_BOX.w, ISLAND_BOX.h, seed + 7);
  ctx.restore();
}

/** A bare floating rock for a project to stand on, in a 400 × 280 box. */
export function* paintRock(ctx: Ctx, size: number, mode: Mode, seed: number): PaintJob {
  const s = size / ROCK_BOX.w, r = rng(seed), P = tones(mode);
  ctx.save();
  ctx.scale(s, s);
  yield* rockUnderside(ctx, P, r, 20, 380, 56, 200 + r() * 20, true);
  grassTop(ctx, P, r, 200, 56, 180, 26);
  // a few shrubs on the rim, so the rock reads as lived on
  for (const bx of [44 + r() * 30, 330 + r() * 26]) {
    for (let i = 0; i < 40; i++) dab(ctx, bx + (r() - 0.5) * 26, 46 - r() * 22, 3 + r() * 4, 2 + r() * 3, P.grass[(r() * 3) | 0], 0.95);
    for (let i = 0; i < 6; i++) dab(ctx, bx + (r() - 0.5) * 22, 40 - r() * 16, 1.6, 1.4, P.flowers[(r() * 4) | 0], 0.95);
  }
  grainAtop(ctx, ROCK_BOX.w, ROCK_BOX.h, seed + 3, 900);
  ctx.restore();
}

/** The live parts: windmill sails ticking round in 8 positions per turn (like drawn
    cels), chimney smoke, and the waterfall when the island is flying. */
export function drawIslandFx(ctx: Ctx, size: number, a: IslandAnchors, t: number, mode: Mode, dpr: number) {
  const s = size / ISLAND_BOX.w, night = mode === "night";
  ctx.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
  ctx.clearRect(0, 0, ISLAND_BOX.w, ISLAND_BOX.h);
  const [hx, hy] = a.hub, [cx, cy] = a.chimney;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(Math.floor(t * 4) * (Math.PI / 8));
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = night ? "#4a3b4a" : "#93634d";
    ctx.fillRect(-1, 0, 2, 38);
    ctx.fillStyle = night ? "rgba(200,198,236,.75)" : "rgba(254,255,249,.92)";
    ctx.fillRect(1, 8, 9, 30);
    ctx.strokeStyle = "rgba(147,99,77,.6)";
    ctx.lineWidth = 0.6;
    for (let y = 12; y < 38; y += 6) {
      ctx.beginPath();
      ctx.moveTo(1, y);
      ctx.lineTo(10, y);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.fillStyle = night ? "#4a3b4a" : "#6b4f3e";
  ctx.beginPath();
  ctx.arc(hx, hy, 3, 0, Math.PI * 2);
  ctx.fill();
  const col = night ? "200,198,236" : "254,255,249";
  for (let i = 0; i < 6; i++) {
    const k = (t * 0.22 + i / 6) % 1, x = cx + k * 30 + Math.sin(k * 6 + i) * 3, y = cy - k * 70, rad = 4 + k * 12;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, `rgba(${col},${0.55 * (1 - k)})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  if (a.fall) {
    const [fx, fy] = a.fall, len = 150;
    const wg = ctx.createLinearGradient(0, fy, 0, fy + len);
    wg.addColorStop(0, night ? "rgba(180,190,240,.8)" : "rgba(225,245,250,.9)");
    wg.addColorStop(1, "rgba(225,245,250,0)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(fx - 3, fy);
    ctx.quadraticCurveTo(fx + 6, fy + 30, fx + 4, fy + len);
    ctx.lineTo(fx + 12, fy + len);
    ctx.quadraticCurveTo(fx + 12, fy + 30, fx + 4, fy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = night ? "rgba(230,235,255,.6)" : "rgba(255,255,255,.85)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.9 + i / 5) % 1, y = fy + 8 + k * (len - 30);
      ctx.globalAlpha = 1 - k;
      ctx.beginPath();
      ctx.moveTo(fx + 4 + k * 2, y);
      ctx.lineTo(fx + 5 + k * 2, y + 10);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
