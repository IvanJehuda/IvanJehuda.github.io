"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { paintQueue, type PaintJob } from "@/lib/paint/core";
import type { Mode } from "@/lib/paint/palettes";
import { useNearViewport, useSceneMode } from "@/lib/scene/hooks";

export type TilePainter = (ctx: CanvasRenderingContext2D, size: number, mode: Mode) => PaintJob;

const MODES: Mode[] = ["day", "night"];

/**
 * A texture that fills a tall band by repeating one small painted tile, instead of a
 * canvas as tall as the band. The tile is painted once per mode in idle time, turned
 * into an image, and used as a repeating background: no big canvas to allocate, copy
 * or composite. Tile painters must wrap at the edges. `paint` must be stable.
 */
export function TiledLayer({ id, paint, size = 640, className = "", style }: { id: string; paint: TilePainter; size?: number; className?: string; style?: CSSProperties }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useNearViewport(box);
  const mode = useSceneMode();
  const modeRef = useRef(mode);
  const paintRef = useRef(paint);
  const [urls, setUrls] = useState<Record<Mode, string | null>>({ day: null, night: null });

  useEffect(() => {
    paintRef.current = paint;
  }, [paint]);

  useEffect(() => {
    if (!near) return;
    const made: string[] = [];
    for (const m of MODES) {
      paintQueue.add(
        `${id}:${m}`,
        [
          function* () {
            // a CPU canvas: turning it into an image then never waits on the GPU
            const c = document.createElement("canvas");
            c.width = c.height = size;
            const ctx = c.getContext("2d", { willReadFrequently: true })!;
            yield* paintRef.current(ctx, size, m);
            c.toBlob((b) => {
              if (!b) return;
              const url = URL.createObjectURL(b);
              made.push(url);
              setUrls((u) => ({ ...u, [m]: url }));
            });
          },
        ],
        { priority: m === modeRef.current ? 0 : 1 },
      );
    }
    return () => {
      MODES.forEach((m) => paintQueue.cancel(`${id}:${m}`));
      made.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [near, id, size]);

  useEffect(() => {
    if (modeRef.current === mode) return;
    modeRef.current = mode;
    paintQueue.promote((k) => k === `${id}:${mode}`);
  }, [mode, id]);

  const other: Mode = mode === "day" ? "night" : "day";
  const shown: Mode = urls[mode] || !urls[other] ? mode : other;

  return (
    <div ref={box} aria-hidden="true" className={`pointer-events-none absolute ${className}`} style={style}>
      {MODES.map((m) => (
        <div
          key={m}
          className={`layer absolute inset-0 ${urls[m] ? "ready" : ""} ${shown === m ? "on" : ""}`}
          style={urls[m] ? { backgroundImage: `url(${urls[m]})`, backgroundSize: `${size}px ${size}px` } : undefined}
        />
      ))}
    </div>
  );
}
