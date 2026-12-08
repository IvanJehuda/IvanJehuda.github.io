import type { CSSProperties } from "react";
import { rng } from "@/lib/paint/core";

/* Birds by day and fireflies by night: pure CSS, so they cost nothing per frame. */

const WINGS = (
  <svg viewBox="0 0 22 12" className="h-full w-full overflow-visible">
    <path className="wing-a" d="M1 6 Q6 0 11 6 Q16 0 21 6" stroke="#224053" strokeWidth="1.6" fill="none" />
    <path className="wing-b" d="M1 3 Q6 8 11 6 Q16 8 21 3" stroke="#224053" strokeWidth="1.6" fill="none" />
  </svg>
);

export function Birds({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const flock = [
    { top: "0%", width: 22, delay: 0 },
    { top: "26%", width: 16, delay: -9 },
    { top: "58%", width: 19, delay: -17 },
  ];
  return (
    <div aria-hidden="true" className={`day-only pointer-events-none absolute ${className}`} style={style}>
      {flock.map((b, i) => (
        <div key={i} className="bird absolute -left-[6%] h-3" style={{ top: b.top, width: b.width, animationDelay: `${b.delay}s` }}>
          {WINGS}
        </div>
      ))}
    </div>
  );
}

export function Fireflies({ count = 22, seed = 8, className = "", style }: { count?: number; seed?: number; className?: string; style?: CSSProperties }) {
  const r = rng(seed);
  const flies = Array.from({ length: count }, () => ({
    left: r() * 100,
    top: r() * 90,
    d1: -r() * 9,
    d2: -r() * 9,
  }));
  return (
    <div aria-hidden="true" className={`night-only pointer-events-none absolute ${className}`} style={style}>
      {flies.map((f, i) => (
        <i
          key={i}
          className="firefly absolute size-1 rounded-full bg-[#fff3b0] shadow-[0_0_8px_3px_rgb(255_228_140/0.55)]"
          style={{ left: `${f.left}%`, top: `${f.top}%`, animationDelay: `${f.d1}s, ${f.d2}s` }}
        />
      ))}
    </div>
  );
}
