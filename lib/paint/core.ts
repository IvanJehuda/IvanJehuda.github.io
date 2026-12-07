/* The small pieces every painter shares: seeded randomness, canvas sizing, and the
   two kinds of job the scene runs (paint once, sliced; draw live, throttled). */

/** Park–Miller. Seeded, so a scene paints the same on every visit and in both modes. */
export function rng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* Soft layers (sky, clouds, field) are blurred by design, so they paint at 1×. Only
   the island and the live grass get extra pixels, and never more than 1.5×. */
export const SOFT_DPR = 1;
export function crispDpr(): number {
  return Math.min(1.5, typeof window === "undefined" ? 1 : window.devicePixelRatio || 1);
}

export function sizeCanvas(
  c: HTMLCanvasElement,
  w: number,
  h: number,
  dpr: number,
): CanvasRenderingContext2D {
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const ctx = c.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/* ---------- paint queue ----------
   A painter is a generator that yields between costly parts. The queue runs steps in
   idle time, about 8 ms at a time, so no single piece of work holds the page long
   enough to stutter. Lower priority runs first; equal priority keeps insertion order. */

export type PaintJob = Generator<unknown, void, unknown>;

type Entry = {
  key: string;
  priority: number;
  make: (() => PaintJob)[];
  current?: PaintJob;
  onDone?: () => void;
};

export type PaintQueue = {
  add(key: string, jobs: (() => PaintJob)[], o?: { priority?: number; onDone?: () => void }): void;
  flush(match: (key: string) => boolean): void;
  promote(match: (key: string) => boolean): void;
  cancel(key: string): void;
};

export function createPaintQueue(sliceMs = 8): PaintQueue {
  let queue: Entry[] = [];
  let scheduled = false;

  const idle = (fn: () => void) => {
    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      window.requestIdleCallback(fn, { timeout: 300 });
    } else setTimeout(fn, 16);
  };

  /** One step of an entry. True once the entry has nothing left to do. */
  function advance(e: Entry): boolean {
    for (;;) {
      if (!e.current) {
        const next = e.make.shift();
        if (!next) return true;
        e.current = next();
      }
      const t0 = performance.now();
      const done = e.current.next().done;
      const ms = performance.now() - t0;
      if (ms > 12 && typeof window !== "undefined" && (window as unknown as { __paintLog?: unknown[] }).__paintLog)
        (window as unknown as { __paintLog: unknown[] }).__paintLog.push([e.key, Math.round(ms)]);
      if (done) {
        e.current = undefined;
        continue;
      }
      return false;
    }
  }

  function finish(e: Entry) {
    queue = queue.filter((x) => x !== e);
    e.onDone?.();
  }

  function slice() {
    scheduled = false;
    const t0 = performance.now();
    while (queue.length && performance.now() - t0 < sliceMs) {
      const e = queue[0];
      try {
        if (advance(e)) finish(e);
      } catch (err) {
        // one broken painter must not stop the others; its layer simply stays unpainted
        queue = queue.filter((x) => x !== e);
        console.error(`paint job ${e.key} failed`, err);
      }
    }
    schedule();
  }

  function schedule() {
    if (scheduled || !queue.length) return;
    scheduled = true;
    idle(slice);
  }

  return {
    add(key, jobs, o = {}) {
      queue = queue.filter((e) => e.key !== key);
      const entry: Entry = { key, priority: o.priority ?? 0, make: [...jobs], onDone: o.onDone };
      const at = queue.findIndex((e) => e.priority > entry.priority);
      if (at === -1) queue.push(entry);
      else queue.splice(at, 0, entry);
      schedule();
    },
    flush(match) {
      for (const e of queue.filter((x) => match(x.key))) {
        try {
          while (!advance(e));
          finish(e);
        } catch (err) {
          queue = queue.filter((x) => x !== e);
          console.error(`paint job ${e.key} failed`, err);
        }
      }
    },
    promote(match) {
      // move matching entries to the front, keeping their relative order
      const hit = queue.filter((e) => match(e.key));
      if (!hit.length) return;
      hit.forEach((e) => (e.priority = -1));
      queue = [...hit, ...queue.filter((e) => !match(e.key))];
      schedule();
    },
    cancel(key) {
      queue = queue.filter((e) => e.key !== key);
    },
  };
}

/** One queue for the whole page, so every section's layers take turns. */
export const paintQueue = createPaintQueue();

/* ---------- live loop ----------
   Limited animation, the way anime is drawn "on twos": a new drawing about 12 times
   a second, not 60. Cheaper, and it reads as hand-drawn rather than tweened. */

export const LIVE_FPS = 12;

export function createLiveLoop(draw: (t: number) => void, fps = LIVE_FPS) {
  let raf = 0;
  let last = 0;
  const step = 1000 / fps;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (now - last < step) return;
    last = now;
    draw(now / 1000);
  };
  return {
    start() {
      if (!raf) raf = requestAnimationFrame(tick);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    drawOnce() {
      draw(performance.now() / 1000);
    },
  };
}
