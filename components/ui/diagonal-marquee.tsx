import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Rows of content drifting sideways under a shared tilt, each row on its own
   clock so the field never reads as one rigid block sliding past.

   Adapted from Great UI's diagonal marquee carousel (MIT, Saurabh Sharma,
   https://great-ui.com). That original hardcodes fixed-size image cards; this
   takes arbitrary nodes so the same motion can carry pills, logos, or cards.
   Keyframes live in globals.css rather than an inline <style> tag, so a page
   with several marquees ships one copy of them.

   No client boundary: the whole thing is CSS animation, and the
   reduced-motion escape is a media query rather than a hook. */

export interface DiagonalMarqueeRow {
  id: string;
  /** Rendered once per loop copy. Tiled up to `minItemsPerRow` if short. */
  items: ReactNode[];
  /** Seconds for one full pass. Defaults to a count-normalised guess. */
  duration?: number;
  /** Defaults to alternating, starting leftward on the first row. */
  direction?: "left" | "right";
}

export interface DiagonalMarqueeProps {
  rows: DiagonalMarqueeRow[];
  /** Degrees. Negative tilts the rows up toward the right. */
  angle?: number;
  /** Short rows repeat up to this many items so the seam stays off screen. */
  minItemsPerRow?: number;
  /** Roughly how long one item takes to cross; row duration scales from it. */
  secondsPerItem?: number;
  /** Width of the rotated field. Needs headroom past 100vw to cover corners. */
  fieldWidthClassName?: string;
  /** Vertical gap between rows. Widening it also makes the tilted stack taller,
      which is how you get rows to overflow a band rather than float inside it. */
  rowGapClassName?: string;
  /** How far the edge fade reaches in, as a CSS length. Small values let rows
      run to the boundary and clip; large values dissolve them well before it. */
  fadeY?: string;
  fadeX?: string;
  className?: string;
  rowClassName?: string;
}

/* A track only loops seamlessly if it holds two identical copies and travels
   exactly half its width, so a two-item row would visibly repeat within a
   single screen. Tiling pads it out before that duplication happens. */
function tile<T>(items: T[], min: number): T[] {
  if (items.length === 0) return items;
  const out = [...items];
  while (out.length < min) out.push(...items);
  return out;
}

export function DiagonalMarquee({
  rows,
  angle = -11,
  minItemsPerRow = 9,
  secondsPerItem = 3.4,
  fieldWidthClassName = "w-[130vw]",
  rowGapClassName = "gap-3 md:gap-4",
  fadeY,
  fadeX,
  className,
  rowClassName,
}: DiagonalMarqueeProps) {
  /* Left undefined when unset so the stylesheet's own defaults win, rather than
     writing an empty custom property that would resolve the mask to nothing. */
  const fade = {
    ...(fadeY ? { "--marquee-fade-y": fadeY } : {}),
    ...(fadeX ? { "--marquee-fade-x": fadeX } : {}),
  } as CSSProperties;

  return (
    <div
      className={cn("marquee-field relative overflow-hidden", className)}
      style={fade}
    >
      <div
        className={cn(
          "absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col",
          rowGapClassName,
          fieldWidthClassName,
        )}
        /* `rotate` rather than a transform string: Tailwind's translate
           utilities write the separate `translate` property, and the two
           compose without either one clobbering the other. */
        style={{ rotate: `${angle}deg` }}
      >
        {rows.map((row, i) => {
          const items = tile(row.items, minItemsPerRow);
          const direction = row.direction ?? (i % 2 === 0 ? "left" : "right");
          /* Item count sets the base pace; the stagger keeps neighbouring rows
             from falling into step, which is what makes a marquee look rigid. */
          const duration =
            row.duration ?? items.length * secondsPerItem * (1 + (i % 3) * 0.12);

          return (
            <div
              key={row.id}
              className={cn("marquee-row flex overflow-hidden", rowClassName)}
            >
              <div
                className={cn(
                  "marquee-track flex w-max shrink-0",
                  direction === "right" && "marquee-track-reverse",
                )}
                style={
                  {
                    "--marquee-duration": `${duration.toFixed(1)}s`,
                  } as CSSProperties
                }
              >
                {/* Both copies carry the same trailing padding as the inner
                    gap, so the -50% wrap lands on an even rhythm. */}
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    className="flex shrink-0 items-center gap-3 pr-3 md:gap-4 md:pr-4"
                  >
                    {items.map((item, j) => (
                      <Fragment key={j}>{item}</Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
