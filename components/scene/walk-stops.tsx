"use client";

/* The stops on the Experience walk. Each role has a year plank hung on its lantern in the
   painting, sized by how far off it stands, so the planks trace the walk from then (by
   the horizon) to now (at your feet). Beside each plank stands its card: at rest just
   the role, drawn smaller the further off it is; hovered or focused (card or plank), it
   comes up to the same full size as any other and opens its dates, organisation and
   details. Cards are nudged apart so none overlap at rest, and a short dashed line keeps
   each one tied to its plank. */

import { useEffect, useRef, useState } from "react";
import { cardSide, lanternGap, lanternHeight, pathX, stopDepth, stopY, WALK } from "@/lib/scene/walk";

/* work hangs a wooden plank on its lantern, study a milestone, an award a red banner */
type Kind = "work" | "study" | "award";
type Item = { role: string; org?: string; period: string; points: string[]; kind?: Kind };
const BADGE: Record<Kind, string> = {
  work: "bg-[#93634d] text-[#fff0db] dark:bg-[#4a3b4a] dark:text-[#e6e2f7]",
  study: "bg-[#d7dccd] text-ink dark:bg-[#c9c8de]",
  award: "bg-roof text-[#2b1a14] dark:text-ink",
};

/* "Jan 2025 - Dec 2025" → "Jan ’25": two roles can start in the same year */
const short = (p: string) => {
  const m = p.match(/([A-Z][a-z]{2})\s+(\d{4})/);
  return m ? `${m[1]} ’${m[2]!.slice(2)}` : p;
};

const CARD = 420; // a card's full width: wide rather than tall
const PAD = 16; // its padding
const LINE = 25; // one line of the role, at full size
const CHARS = 37; // about this many characters of the role fit on a line
const SPACE = 10; // between cards at rest
const EDGE = 20; // from the section's edges

/* at rest a card is drawn this big: small by the horizon, full size at your feet */
const restScale = (d: number) => 0.55 + (0.45 * d) / WALK.near;
const restLines = (role: string) => Math.max(1, Math.ceil(role.length / CHARS));

function Card({ item, open }: { item: Item; open: boolean }) {
  return (
    <>
      <div className="walk-more" data-open={open ? "" : undefined}>
        <div>
          <p className={`mb-2 inline-block rounded-lg px-2.5 py-1 font-mono text-xs tracking-[0.02em] ${BADGE[item.kind ?? "work"]}`}>{item.period}</p>
        </div>
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug text-ink">{item.role}</h3>
      <div className="walk-more" data-open={open ? "" : undefined}>
        <div>
          {item.org && <p className="mt-0.5 text-[15px] font-semibold text-accent">{item.org}</p>}
          <ul className="space-y-2 pt-3 text-[15px] leading-relaxed text-ink-muted">
            {item.points.map((pt) => (
              <li key={pt} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#a9d159] dark:bg-[#8fa4d6]" />
                {pt}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

export function WalkStops({ items, h, now: here = true }: { items: Item[]; h: number; now?: boolean }) {
  const n = items.length;
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const [hot, setHot] = useState<number | null>(null);

  useEffect(() => {
    const section = box.current?.parentElement;
    if (!section) return;
    const ro = new ResizeObserver(([e]) => e && setW(e.contentRect.width));
    ro.observe(section);
    return () => ro.disconnect();
  }, []);

  // at rest a card is only as wide as its role: measure each role in the heading's own
  // font, once the fonts are in, and keep the full-size width it needs
  const [fit, setFit] = useState<number[] | null>(null);
  const roles = items.map((it) => it.role).join("|");
  useEffect(() => {
    if (w === 0) return;
    let live = true;
    document.fonts.ready.then(() => {
      const h3 = box.current?.querySelector("h3");
      const ctx = document.createElement("canvas").getContext("2d");
      if (!live || !h3 || !ctx) return;
      const cs = getComputedStyle(h3);
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      setFit(roles.split("|").map((r) => Math.ceil(ctx.measureText(r).width) + PAD * 2 + 4));
    });
    return () => {
      live = false;
    };
  }, [w > 0, roles]); // eslint-disable-line react-hooks/exhaustive-deps

  // each plank where the painter put its lantern; each card just outside it, level with it
  const stops = items.map((item, i) => {
    const d = stopDepth(i, n), side = cardSide(i, n), out = side === "left" ? -1 : 1, s = restScale(d);
    const sx = pathX(d, n) * w + out * (2 + d * Math.min(w, 1440) * 0.085 + lanternGap(d));
    const sy = stopY(i, n, h) - lanternHeight(d) * 0.5;
    const fw = Math.min(CARD, fit?.[i] ?? CARD); // its width at rest, at full size
    const lines = fit && fit[i]! <= CARD ? 1 : restLines(item.role);
    const rw = fw * s, rh = (PAD * 2 + lines * LINE) * s;
    const gap = 34 + 20 * d + (7 + 9 * d) * 2; // clear of the plank, with a little air
    let x = side === "left" ? sx - gap - rw : sx + gap;
    x = Math.min(Math.max(x, EDGE), w - EDGE - rw);
    return { item, i, d, side, s, sx, sy, x, y: sy - rh / 2, fw, rw, rh };
  });
  // nudge apart: walking from far to near, any card that overlaps one already placed moves
  // down below it; then anything pushed off the bottom moves the column back up
  const placed: typeof stops = [];
  for (const c of [...stops].sort((a, b) => a.y - b.y)) {
    for (const p of placed) {
      const overlapX = c.x < p.x + p.rw + SPACE && p.x < c.x + c.rw + SPACE;
      if (overlapX && c.y < p.y + p.rh + SPACE && p.y < c.y + c.rh + SPACE) c.y = p.y + p.rh + SPACE;
    }
    placed.push(c);
  }
  for (const c of [...placed].reverse()) {
    const limit = Math.min(h - EDGE, ...placed.filter((p) => p !== c && p.y > c.y && c.x < p.x + p.rw && p.x < c.x + c.rw).map((p) => p.y - SPACE));
    if (c.y + c.rh > limit) c.y = limit - c.rh;
  }
  const now = WALK.horizon + WALK.now * (h - WALK.horizon);
  const lower = WALK.horizon + (h - WALK.horizon) * 0.5; // below this, cards open upward

  return (
    <>
      {/* phones: a plain list over the painting */}
      <ol className="relative z-[2] space-y-5 px-5 pb-48 pt-[260px] md:hidden">
        {items.map((item) => (
          <li key={item.role + item.org}>
            <article className="cloud-card p-5">
              <Card item={item} open />
            </article>
          </li>
        ))}
      </ol>

      <div ref={box} className="hidden md:block">
        {w > 0 && (
          <>
            <svg aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-[20]" width={w} height={h}>
              {stops.map((c) => {
                const ex = c.side === "left" ? c.x + c.rw : c.x, ey = c.y + c.rh / 2;
                return (
                  <g key={c.i} className={`walk-tie ${hot === c.i ? "hot" : ""}`}>
                    <path d={`M${c.sx},${c.sy} L${ex},${ey}`} className="walk-tie-under" />
                    <path d={`M${c.sx},${c.sy} L${ex},${ey}`} className="walk-tie-line" />
                  </g>
                );
              })}
            </svg>

            {here && <span aria-hidden="true" className="walk-now" style={{ left: `${(pathX(WALK.now, n) * 100).toFixed(2)}%`, top: now }}>
              Now · you are here
            </span>}

            {stops.map((c) => (
              <span
                key={c.i}
                aria-hidden="true"
                className={`walk-sign ${c.item.kind ?? "work"} ${hot === c.i ? "on" : ""}`}
                style={{ left: c.sx, top: c.sy, fontSize: 7 + 9 * c.d, zIndex: 21 + c.i }}
                onMouseEnter={() => setHot(c.i)}
                onMouseLeave={() => setHot(null)}
              >
                {short(c.item.period)}
              </span>
            ))}

            <ol>
              {stops.map((c) => {
                // held by the edge nearest its plank, so it grows away from the path when it
                // widens, and by the edge it won't run off when it opens
                const up = c.y + c.rh / 2 > lower;
                return (
                  <li
                    key={c.i}
                    className={`walk-note ${hot === c.i ? "hot" : ""}`}
                    style={{
                      ...(c.side === "left" ? { right: w - (c.x + c.rw) } : { left: c.x }),
                      width: hot === c.i ? CARD : c.fw,
                      zIndex: hot === c.i ? 40 : 30 + c.i,
                      ...(up ? { bottom: h - (c.y + c.rh) } : { top: c.y }),
                      ["--s" as string]: c.s.toFixed(3),
                      ["--o" as string]: `${c.side === "left" ? "right" : "left"} ${up ? "bottom" : "top"}`,
                    }}
                    onMouseEnter={() => setHot(c.i)}
                    onMouseLeave={() => setHot(null)}
                  >
                    <article tabIndex={0} className="cloud-card" style={{ padding: PAD }} onFocus={() => setHot(c.i)} onBlur={() => setHot(null)}>
                      <Card item={c.item} open={hot === c.i} />
                    </article>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </>
  );
}
