"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { motion, useReducedMotion } from "motion/react";

type SourceImage = { src: StaticImageData; alt: string };
type Direction = "up" | "down";

const GAP = 12; // px
const SPEED = 28; // px per second

// Which source images go in which column, in order. Column lengths can differ.
const COLUMN_LAYOUT: { indices: number[]; direction: Direction }[] = [
  { indices: [0, 3], direction: "up" },
  { indices: [1, 4], direction: "down" },
  { indices: [2], direction: "up" },
];

function Tile({ image, priority }: { image: SourceImage; priority?: boolean }) {
  return (
    <div
      className="relative w-full shrink-0 overflow-hidden rounded-xl border border-border"
      style={{ aspectRatio: `${image.src.width} / ${image.src.height}` }}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes="(min-width: 1024px) 14rem, 30vw"
        className="object-cover"
        priority={priority}
      />
    </div>
  );
}

function ConveyorColumn({ images, direction }: { images: SourceImage[]; direction: Direction }) {
  const reduce = useReducedMotion();
  const columnRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const [repeatCount, setRepeatCount] = useState(1);
  const [blockHeight, setBlockHeight] = useState(0);

  // Columns with short/landscape images won't naturally fill the viewport
  // height with just one pass through `images`, which would leave a gap in
  // the loop. Keep repeating the list until one block is tall enough.
  useEffect(() => {
    const columnEl = columnRef.current;
    const blockEl = blockRef.current;
    if (!columnEl || !blockEl) return;

    const measure = () => {
      const viewport = columnEl.offsetHeight;
      const height = blockEl.offsetHeight;
      if (height > 0 && height < viewport) {
        setRepeatCount((n) => n + 1);
        return;
      }
      setBlockHeight(height);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(columnEl);
    observer.observe(blockEl);
    return () => observer.disconnect();
  }, []);

  const blockImages = Array.from({ length: repeatCount }, () => images).flat();
  const cycleDistance = blockHeight + GAP;
  const canAnimate = !reduce && blockHeight > 0;

  return (
    <div ref={columnRef} className="relative h-full flex-1 overflow-hidden">
      <motion.div
        className="flex flex-col"
        style={{ gap: GAP }}
        animate={
          canAnimate
            ? direction === "up"
              ? { y: [0, -cycleDistance] }
              : { y: [-cycleDistance, 0] }
            : undefined
        }
        transition={{ duration: cycleDistance / SPEED, repeat: Infinity, ease: "linear" }}
      >
        <div ref={blockRef} className="flex flex-col" style={{ gap: GAP }}>
          {blockImages.map((image, i) => (
            <Tile key={i} image={image} priority={i < 2} />
          ))}
        </div>
        <div className="flex flex-col" style={{ gap: GAP }} aria-hidden="true">
          {blockImages.map((image, i) => (
            <Tile key={`dup-${i}`} image={image} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export function HeroMasonry({ images }: { images: SourceImage[] }) {
  return (
    <div className="relative h-[28rem] overflow-hidden sm:h-[32rem] lg:h-[calc(100dvh-4rem)]">
      {/* The left edge fades by masking to transparent rather than by painting
          a --bg gradient over the tiles. Behind this column sits the animated
          shader field, whose colour moves and flips with the theme, so any
          fixed fade colour would show as a seam against it. A mask composites
          against whatever is actually there. Widths match the gradient this
          replaced: 6rem / 8rem / 9rem. */}
      <div className="flex h-full gap-3 [mask-image:linear-gradient(to_right,transparent,#000_6rem)] sm:[mask-image:linear-gradient(to_right,transparent,#000_8rem)] lg:[mask-image:linear-gradient(to_right,transparent,#000_9rem)]">
        {COLUMN_LAYOUT.map((col, i) => (
          <ConveyorColumn
            key={i}
            images={col.indices.map((idx) => images[idx])}
            direction={col.direction}
          />
        ))}
      </div>
    </div>
  );
}
