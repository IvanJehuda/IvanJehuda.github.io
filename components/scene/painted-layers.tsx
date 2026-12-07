"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { crispDpr, paintQueue, sizeCanvas, SOFT_DPR, type PaintJob } from "@/lib/paint/core";
import type { Mode } from "@/lib/paint/palettes";
import { useNearViewport, useSceneMode, useStableSize } from "@/lib/scene/hooks";

export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, mode: Mode) => PaintJob;

const MODES: Mode[] = ["day", "night"];

/**
 * One painted layer, in both modes. Each mode paints once (in idle-time slices, into an
 * offscreen canvas, then copied in one go, so a half-painted frame never shows) as soon
 * as the layer comes within a screen of the viewport. The active mode paints first and
 * the other follows, so switching mode never waits. `paint` must be a stable function.
 */
export function PaintedLayers({
  id,
  paint,
  dpr = "soft",
  className = "",
  style,
}: {
  id: string;
  paint: Painter;
  dpr?: "soft" | "crisp";
  className?: string;
  style?: CSSProperties;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvases = useRef<Record<Mode, HTMLCanvasElement | null>>({ day: null, night: null });
  const near = useNearViewport(box);
  const { w, h } = useStableSize(box);
  const mode = useSceneMode();
  const modeRef = useRef(mode);
  const paintRef = useRef(paint);
  const [ready, setReady] = useState<Record<Mode, boolean>>({ day: false, night: false });

  useEffect(() => {
    paintRef.current = paint;
  }, [paint]);

  useEffect(() => {
    if (!near || !w || !h) return;
    const d = dpr === "crisp" ? crispDpr() : SOFT_DPR;
    for (const m of MODES) {
      const target = canvases.current[m];
      if (!target) continue;
      paintQueue.add(
        `${id}:${m}`,
        [
          function* () {
            const off = document.createElement("canvas");
            const ctx = sizeCanvas(off, w, h, d);
            yield* paintRef.current(ctx, w, h, m);
            target.width = off.width;
            target.height = off.height;
            target.getContext("2d")!.drawImage(off, 0, 0);
          },
        ],
        { priority: m === modeRef.current ? 0 : 1, onDone: () => setReady((r) => (r[m] ? r : { ...r, [m]: true })) },
      );
    }
    return () => MODES.forEach((m) => paintQueue.cancel(`${id}:${m}`));
  }, [near, w, h, id, dpr]);

  // Switched mode before that mode finished painting: move it to the front of the queue
  // and keep showing the other mode until it is ready. Never paint it synchronously: that
  // would put every nearby layer's whole paint into one long task.
  useEffect(() => {
    if (modeRef.current === mode) return;
    modeRef.current = mode;
    paintQueue.promote((k) => k === `${id}:${mode}`);
  }, [mode, id]);

  const other: Mode = mode === "day" ? "night" : "day";
  const shown: Mode = ready[mode] || !ready[other] ? mode : other;

  return (
    <div ref={box} aria-hidden="true" className={`pointer-events-none absolute ${className}`} style={style}>
      {MODES.map((m) => (
        <canvas
          key={m}
          ref={(el) => {
            canvases.current[m] = el;
          }}
          data-mode={m}
          className={`layer absolute inset-0 h-full w-full ${ready[m] ? "ready" : ""} ${shown === m ? "on" : ""}`}
        />
      ))}
    </div>
  );
}
