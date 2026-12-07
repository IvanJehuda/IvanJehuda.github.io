"use client";

import { useEffect, type RefObject } from "react";

export const LIFTOFF = { liftVh: 80 } as const;

export function clamp01(x: number) {
  return Math.min(1, Math.max(0, x));
}

/** How far scrollY has travelled through [start, start + length], clamped to 0..1. */
export function progress(scrollY: number, start: number, length: number) {
  return length <= 0 ? (scrollY >= start ? 1 : 0) : clamp01((scrollY - start) / length);
}

export type PathPoint = { at: number; x: number; y: number; scale: number };

/** Position on a path of keyframes (at = 0..1), linear between neighbours. */
export function lerpPath(points: PathPoint[], p: number) {
  if (p <= points[0].at) return points[0];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (p <= b.at) {
      const k = (p - a.at) / (b.at - a.at || 1);
      return { at: p, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, scale: a.scale + (b.scale - a.scale) * k };
    }
  }
  return points[points.length - 1];
}

/**
 * Calls `apply` with the current scroll position at most once per frame. Nothing here
 * paints: callers only write transforms or CSS variables.
 */
export function useScrollFrame(apply: () => void, enabled = true, deps: unknown[] = []) {
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        apply();
      });
    };
    apply();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);
}

export type ElRef = RefObject<HTMLElement | null>;
