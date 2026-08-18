"use client";

import { useState } from "react";
import Image from "next/image";
import { List, X, DownloadSimple } from "@phosphor-icons/react";
import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/theme-toggle";
import { navLinks, profile } from "@/lib/data";

export function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/85 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between">
        <a
          href="#hero"
          aria-label={profile.name}
          onClick={() => setOpen(false)}
        >
          <Image
            src="/logo/light.png"
            alt={profile.name}
            width={305}
            height={158}
            priority
            className="h-9 w-auto dark:hidden"
          />
          <Image
            src="/logo/dark.png"
            alt={profile.name}
            width={305}
            height={158}
            priority
            className="hidden h-9 w-auto dark:block"
          />
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-ink-muted transition-colors hover:text-accent"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <a
            href={profile.cvUrl}
            download
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-strong px-4 py-2 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
          >
            <DownloadSimple size={16} weight="bold" />
            Download CV
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="flex size-9 items-center justify-center rounded-full border border-border text-ink"
          >
            {open ? <X size={18} weight="bold" /> : <List size={18} weight="bold" />}
          </button>
        </div>
      </Container>

      {open ? (
        <div className="border-t border-border bg-bg lg:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-bg-soft hover:text-accent"
              >
                {link.label}
              </a>
            ))}
            <a
              href={profile.cvUrl}
              download
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent-strong px-4 py-2.5 text-sm font-medium text-accent-foreground"
            >
              <DownloadSimple size={16} weight="bold" />
              Download CV
            </a>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
