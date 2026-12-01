"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion, useReducedMotion, type PanInfo } from "motion/react";

/* Deck geometry.

   Offsets are a fixed step rather than a fraction of card width, so cards of
   different sizes fan out along the same rhythm and each one peeks by however
   much its own width allows. The budget that has to hold is:

     maxOffset * spacing + (half the widest card, rotated) <= half the stage

   Break it and the outermost card starts getting cut at the side. The numbers
   below are checked against that at every breakpoint. */
const PERSPECTIVE_PX = 1500;
const DEPTH_PX = 70;
const TILT_X_DEG = 6;
const ACTIVE_LIFT_PX = 16;
const ACTIVE_SCALE = 1.02;
const INACTIVE_SCALE = 0.955;
const MAX_ROTATE_DEG = 8;
const SPRING = { type: "spring", stiffness: 280, damping: 30 } as const;

export type CardVariant = "wide" | "regular";

export type CardStackProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  /* Used for the dot labels, so each one names its project rather than a
     position. */
  getLabel: (item: T) => string;
  /* Cards carrying an image need room beside the copy; text-only cards do
     not, and sizing them to their own content is what keeps the deck from
     looking padded out. */
  getVariant?: (item: T) => CardVariant;
  /* Every card of a variant shares one height, sized for the fullest copy.
     A card with noticeably less copy can take a fraction of it, so its
     footer is not left far below the text. Defaults to 1. */
  getHeightScale?: (item: T) => number;
  renderCard: (
    item: T,
    state: { active: boolean; variant: CardVariant; depth: number },
  ) => ReactNode;
  autoAdvance?: boolean;
  intervalMs?: number;
  className?: string;
};

function wrapIndex(n: number, len: number) {
  if (len <= 0) return 0;
  return ((n % len) + len) % len;
}

function clamp(min: number, value: number, max: number) {
  return Math.round(Math.min(max, Math.max(min, value)));
}

/* Shortest signed distance from active to i, wrapping around the deck, so the
   card two places ahead of the last one reads as two ahead and not len-2
   behind. */
function signedOffset(i: number, active: number, len: number) {
  const raw = i - active;
  if (len <= 1) return raw;
  const alt = raw > 0 ? raw - len : raw + len;
  return Math.abs(alt) < Math.abs(raw) ? alt : raw;
}

export function CardStack<T>({
  items,
  getKey,
  getLabel,
  getVariant,
  getHeightScale,
  renderCard,
  autoAdvance = false,
  intervalMs = 4500,
  className,
}: CardStackProps<T>) {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  // Permanent once the reader takes hold: auto-moving content needs a real way
  // to be stopped, and pausing on hover alone never reaches anyone driving by
  // keyboard or touch.
  const [stopped, setStopped] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(true);

  /* The upstream component hard-coded cardWidth in pixels, which overflows a
     phone. Size is measured off the stage instead.

     The viewport is measured separately because it is the one that bounds the
     fan. The stage stops growing at its max-width, but the section around it
     runs the full window, so on a wide screen there is unused room either side
     that the spread is free to use. Watching only the stage would miss it
     entirely: past its max-width the stage stops resizing and the observer
     stops firing, so documentElement is observed too. */
  const [stageWidth, setStageWidth] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      setStageWidth(el.clientWidth);
      setViewportWidth(document.documentElement.clientWidth);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  const len = items.length;
  const narrow = stageWidth > 0 && stageWidth < 640;

  /* A phone has no room to differentiate: every card takes nearly the full
     width and turns upright, and only the nearest neighbour shows behind. */
  const size = (variant: CardVariant) => {
    if (narrow) {
      const width = Math.round(stageWidth * 0.88);
      return { width, height: clamp(300, width * 1.4, 460) };
    }
    const width =
      variant === "wide"
        ? clamp(360, stageWidth * 0.56, 680)
        : clamp(300, stageWidth * 0.43, 520);
    const height =
      variant === "wide"
        ? clamp(320, width * 0.53, 380)
        : clamp(250, width * 0.54, 300);
    return { width, height };
  };

  const variantOf = (item: T): CardVariant => getVariant?.(item) ?? "regular";
  /* On a phone the image stacks under the copy, so every card needs the
     full height there and the scale is ignored. */
  const sizeOf = (item: T) => {
    const base = size(variantOf(item));
    if (narrow) return base;
    return { ...base, height: Math.round(base.height * (getHeightScale?.(item) ?? 1)) };
  };

  const maxOffset = narrow ? 1 : 2;
  const rotateMax = narrow ? 1.5 : MAX_ROTATE_DEG;
  const stepDeg = maxOffset > 0 ? rotateMax / maxOffset : 0;

  /* Spread as far as the room allows rather than as a fixed fraction of the
     stage. The binding constraint is the widest card at the outermost offset,
     measured after rotation since turning a card widens the box it occupies.
     Solving that for the offset gives the largest spacing that still keeps
     every card whole. */
  const widest = size("wide");
  const rad = (rotateMax * Math.PI) / 180;
  const widestHalfRotated =
    (widest.width / 2) * Math.cos(rad) + (widest.height / 2) * Math.sin(rad);
  const room = (viewportWidth || stageWidth) / 2 - 16;
  const spacingCap = Math.floor((room - widestHalfRotated) / maxOffset);
  // Capped so an ultrawide monitor does not fling the deck apart.
  const spacing = narrow ? 10 : Math.max(24, Math.min(spacingCap, 190));

  const tallest = Math.max(...items.map((item) => sizeOf(item).height));

  const go = useCallback(
    (next: number) => {
      setStopped(true);
      setActive(wrapIndex(next, len));
    },
    [len],
  );

  const step = useCallback(
    (direction: 1 | -1) => setActive((a) => wrapIndex(a + direction, len)),
    [len],
  );

  useEffect(() => {
    if (!autoAdvance) return;
    if (reduceMotion || stopped || paused || !visible || !inView) return;
    const id = window.setInterval(() => step(1), Math.max(1200, intervalMs));
    return () => window.clearInterval(id);
  }, [
    autoAdvance,
    intervalMs,
    reduceMotion,
    stopped,
    paused,
    visible,
    inView,
    step,
  ]);

  useEffect(() => {
    const onVisibility = () =>
      setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () =>
      document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry?.isIntersecting ?? true),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!len) return null;

  return (
    <div
      className={className}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={() => setStopped(true)}
    >
      <div
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-roledescription="card deck"
        aria-label="Selected work"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            go(active - 1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            go(active + 1);
          }
        }}
        /* Deliberately not clipped. The geometry above is sized so the fan
           fits, and clipping here is what cut the cards off at the sides. */
        className="relative focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        style={{ height: tallest + 56, perspective: `${PERSPECTIVE_PX}px` }}
      >
        {/* Bottom-aligned, so cards of different heights step up from a shared
            baseline instead of floating at unrelated offsets. */}
        <div className="absolute inset-0 flex items-end justify-center pb-6">
          {items.map((item, i) => {
            const off = signedOffset(i, active, len);
            const abs = Math.abs(off);
            if (abs > maxOffset) return null;

            const isActive = off === 0;
            const variant = variantOf(item);
            const { width, height } = sizeOf(item);

            return (
              <motion.div
                key={getKey(item)}
                className={`absolute bottom-0 will-change-transform ${
                  isActive
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-pointer"
                }`}
                style={{
                  width,
                  height,
                  zIndex: 100 - abs,
                  transformStyle: "preserve-3d",
                }}
                initial={false}
                animate={{
                  x: off * spacing,
                  y: abs * 6 + (isActive ? -ACTIVE_LIFT_PX : 0),
                  rotateZ: off * stepDeg,
                  rotateX: isActive ? 0 : TILT_X_DEG,
                  scale: isActive ? ACTIVE_SCALE : INACTIVE_SCALE,
                  opacity: 1,
                }}
                transition={reduceMotion ? { duration: 0 } : SPRING}
                onClick={() => !isActive && go(i)}
                {...(isActive && !reduceMotion
                  ? {
                      drag: "x" as const,
                      dragConstraints: { left: 0, right: 0 },
                      dragElastic: 0.16,
                      onDragEnd: (
                        _event: MouseEvent | TouchEvent | PointerEvent,
                        info: PanInfo,
                      ) => {
                        const threshold = Math.min(150, width * 0.18);
                        if (info.offset.x > threshold || info.velocity.x > 620)
                          go(active - 1);
                        else if (
                          info.offset.x < -threshold ||
                          info.velocity.x < -620
                        )
                          go(active + 1);
                      },
                    }
                  : null)}
              >
                {/* Depth is applied on a child so it survives alongside the
                    transforms Motion animates on the parent. */}
                <div
                  className="h-full w-full"
                  style={{
                    transform: `translateZ(${-abs * DEPTH_PX}px)`,
                    transformStyle: "preserve-3d",
                  }}
                  /* Only the front card is in the accessibility tree and the
                     tab order. The upstream version left all five reachable,
                     which reads out the whole deck at once and puts links
                     behind other cards into the tab order. */
                  {...(isActive ? null : { inert: true, "aria-hidden": true })}
                >
                  {renderCard(item, { active: isActive, variant, depth: abs })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2">
        {items.map((item, i) => {
          const on = i === active;
          return (
            <button
              key={getKey(item)}
              type="button"
              onClick={() => go(i)}
              aria-label={getLabel(item)}
              aria-current={on ? "true" : undefined}
              className={`h-2 rounded-full transition-all ${
                on ? "w-6 bg-accent" : "w-2 bg-ink/25 hover:bg-ink/45"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
