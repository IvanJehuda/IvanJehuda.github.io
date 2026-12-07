"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { createLiveLoop, crispDpr, sizeCanvas } from "@/lib/paint/core";
import type { Mode } from "@/lib/paint/palettes";
import { useInView, usePageVisible, useReducedMotion, useSceneMode, useStableSize } from "@/lib/scene/hooks";

/** Called once per size: returns the function that draws one frame at time t. */
export type LiveMaker = (
  w: number,
  h: number,
  dpr: number,
) => (ctx: CanvasRenderingContext2D, t: number, mode: Mode) => void;

/**
 * A small live layer: redrawn about 12 times a second, only while it is on screen and
 * the tab is visible. With reduced motion it draws a single still frame. `make` must be
 * a stable function.
 */
export function LiveCanvas({ make, className = "", style }: { make: LiveMaker; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { w, h } = useStableSize(ref);
  const inView = useInView(ref);
  const visible = usePageVisible();
  const reduced = useReducedMotion();
  const mode = useSceneMode();
  const modeRef = useRef(mode);
  const once = useRef<(() => void) | null>(null);

  // Nothing is allocated until the layer is first on screen; after that the canvas keeps
  // its size and pixels, and only the loop starts and stops.
  const sized = useRef("");
  const drawRef = useRef<ReturnType<LiveMaker> | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !w || !h || !inView) return;
    const d = crispDpr();
    const key = `${w}x${h}x${d}`;
    if (sized.current !== key) {
      sizeCanvas(c, w, h, d);
      drawRef.current = make(w, h, d);
      sized.current = key;
    }
    const ctx = c.getContext("2d")!;
    const draw = drawRef.current!;
    const loop = createLiveLoop((t) => {
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      draw(ctx, t, modeRef.current);
    });
    once.current = loop.drawOnce;
    loop.drawOnce();
    if (!reduced && visible) loop.start();
    return () => loop.stop();
  }, [w, h, make, reduced, inView, visible]);

  useEffect(() => {
    modeRef.current = mode;
    once.current?.();
  }, [mode]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute ${className}`} style={style} />;
}
