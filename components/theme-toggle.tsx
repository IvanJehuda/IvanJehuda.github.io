"use client";

import { useTheme } from "next-themes";

/* Sun by day, moon by night. Both icons are always rendered and CSS picks one, so the
   server render matches the client and there is no flash of the wrong icon. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label="Switch between day and night"
      className={`grid size-11 shrink-0 place-items-center rounded-full bg-surface shadow-[0_8px_20px_rgb(34_64_83/0.25)] transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-roof ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-6 dark:hidden" fill="none" stroke="#e17a66" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="#fff0db" />
        <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
      </svg>
      <svg viewBox="0 0 24 24" className="hidden size-6 dark:block" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="#3b4f86" />
      </svg>
    </button>
  );
}
