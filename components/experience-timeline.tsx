"use client";

import { motion } from "motion/react";
import { Reveal } from "@/components/reveal";
import type { ExperienceItem } from "@/lib/data";

export function ExperienceTimeline({ items }: { items: ExperienceItem[] }) {
  return (
    <div className="space-y-10">
      {items.map((item, i) => (
        <Reveal key={`${item.role}-${item.org}`} delay={Math.min(i * 0.05, 0.2)}>
          <motion.div
            className="group relative pl-8"
            style={{ transformOrigin: "left center" }}
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="absolute left-0 top-1.5 size-3.5 rounded-full border-2 border-border bg-bg-soft transition-all duration-300 group-hover:scale-125 group-hover:border-accent" />
            <h3 className="font-display text-lg font-semibold tracking-tight text-ink transition-colors duration-300 group-hover:text-accent">
              {item.role}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              {item.org} · {item.period}
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-muted">
              {item.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </motion.div>
        </Reveal>
      ))}
    </div>
  );
}
