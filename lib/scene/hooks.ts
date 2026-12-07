"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { useTheme } from "next-themes";
import type { Mode } from "@/lib/paint/palettes";

const noop = () => () => {};

/** True once mounted on the client. Before that, media-query stores answer with their
    server snapshot, so a hook that read them would act on a guess. */
export function useMounted(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Motion is allowed only once we know the reader has not asked for less of it. */
export function useMotionAllowed(): boolean {
  const mounted = useMounted();
  const reduced = useReducedMotion();
  return mounted && !reduced;
}

/** "night" when the dark theme is on. Day until mounted, so the server render and the
    first client render agree. */
export function useSceneMode(): Mode {
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  return mounted && resolvedTheme === "dark" ? "night" : "day";
}

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Latches true once the element comes within `margin` of the viewport: a scene starts
    painting a screen before it is seen, and keeps its paint after it leaves. */
export function useNearViewport(ref: RefObject<Element | null>, margin = "100% 0px"): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setNear(true);
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);
  return near;
}

/** Whether the element is on screen right now. Live loops run only while it is. */
export function useInView(ref: RefObject<Element | null>): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

/** The element's size, updated only when it really changes, and debounced so a window
    drag repaints once at the end rather than on every pixel. */
export function useStableSize(ref: RefObject<Element | null>): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let first = true;
    const ro = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
      const apply = () => setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
      clearTimeout(timer.current);
      if (first) {
        first = false;
        apply();
      } else timer.current = setTimeout(apply, 150);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(timer.current);
    };
  }, [ref]);
  return size;
}

/** Whether the tab is visible. */
function subscribeVisibility(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}
export function usePageVisible(): boolean {
  return useSyncExternalStore(subscribeVisibility, () => !document.hidden, () => true);
}
