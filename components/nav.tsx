"use client";

import { useState } from "react";
import Image from "next/image";
import { List, X } from "@phosphor-icons/react";
import { ThemeToggle } from "@/components/theme-toggle";
import { navLinks, profile } from "@/lib/data";

/* Frosted cloud: mostly opaque, so the links read over sky, cloud or meadow alike,
   with a soft blur that lets the scene drift past behind. Night needs more of the
   surface, or the dark sky greys it out. A full liquid-glass pane was tried and
   lost the links over the night sky and warped the cards passing under it. */
const FROST =
  "!bg-surface/80 dark:!bg-surface/90 backdrop-blur-[14px] backdrop-saturate-[1.35] border border-white/55 dark:border-white/30 shadow-[var(--card-shadow),inset_0_1px_0_rgb(255_255_255/0.85)]";

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
      <div className={`cloud-card ${FROST} pointer-events-auto mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 !rounded-full pl-5 pr-2`}>
        <a href="#hero" aria-label={profile.name} onClick={() => setOpen(false)} className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-roof">
          <Image src="/logo/light.png" alt="" width={305} height={158} priority className="h-8 w-auto" />
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md text-[15px] text-ink-muted transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-roof"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="!size-10 !bg-transparent !shadow-none" />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roof md:hidden"
          >
            {open ? <X size={22} weight="bold" /> : <List size={22} weight="bold" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Sections" className={`cloud-card ${FROST} pointer-events-auto mx-auto mt-2 max-w-5xl p-2 md:hidden`}>
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-roof"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
