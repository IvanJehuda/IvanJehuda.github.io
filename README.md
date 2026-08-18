# Ivan Jehuda Angi - Portfolio

A single-page personal portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Tech stack

- **Next.js 16** (App Router, static export-friendly, no backend)
- **TypeScript**
- **Tailwind CSS v4**
- **Motion** (`motion/react`) for subtle fade/slide-on-scroll reveals
- **next-themes** for the light/dark mode toggle
- **Phosphor Icons** for all iconography

## Getting started

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view it.

## Editing content

All profile, project, skill, experience, education, and award content lives in a single file:

```
lib/data.ts
```

Edit the values there to update the site. No component code needs to change for normal content edits (new project, new job, new skill, etc.).

A few things to fill in yourself:

- **`profile.github`** and **`profile.linkedin`** in `lib/data.ts` are currently empty strings. Add your profile URLs and the Contact section will automatically show those links.
- **Project links** - each project in the `projects` array has a `links` field (currently empty arrays). Add `{ label: "GitHub", url: "https://..." }` entries to show links on a project card.
- **CV / resume** - drop your PDF at `public/cv.pdf`. The "Download CV" buttons in the nav and hero already link to `/cv.pdf`.

## Project structure

```
app/
  layout.tsx       Root layout, fonts, theme provider
  page.tsx          Assembles all sections
  globals.css       Warm color tokens (light + dark) and base styles
components/
  nav.tsx           Sticky nav, mobile menu, theme toggle, Download CV
  hero.tsx          Hero / About
  skills.tsx
  projects.tsx
  experience.tsx
  education.tsx     Renders Education and the Awards component side by side
  awards.tsx
  contact.tsx
  footer.tsx
  theme-provider.tsx
  theme-toggle.tsx
  reveal.tsx        Scroll-reveal animation wrapper (respects prefers-reduced-motion)
  ui/
    container.tsx
    section-heading.tsx
lib/
  data.ts           All editable content
```

## Design notes

- Color palette is a warm cream/charcoal base with a single burnt-orange accent, defined as CSS variables in `app/globals.css` (`--bg`, `--ink`, `--accent`, etc.) so light and dark mode share the same component code.
- Body and headings both use Source Serif 4 (`font-sans` / `font-display`), a warm transitional serif standing in for Freight Text / Freight Text Pro; the optical-size axis keeps small text legible and headlines refined. Monospace tags still use Geist Mono. Self-hosted via `next/font`.
- Motion is intentionally restrained: a single fade/slide-up reveal per element, no parallax or scroll-hijacking, and it fully respects `prefers-reduced-motion`.

## Deploying to Vercel

1. Push this repository to GitHub (or GitLab/Bitbucket).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel auto-detects Next.js - no environment variables or build settings are required.
4. Click **Deploy**.

For subsequent updates, just push to your main branch; Vercel will redeploy automatically.

You can also deploy from the CLI:

```bash
npm install -g vercel
vercel
```
