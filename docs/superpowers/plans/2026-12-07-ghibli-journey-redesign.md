# Ghibli Journey Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the porto front page as one code-painted, gently animated journey (lift-off, above the clouds, through the clouds, along a path, landing) with a full night mode, while staying light.

**Architecture:** A small canvas painting library (`lib/paint/`) ported from the approved spike paints static layers once per mode in sliced idle-time jobs, and redraws only small "live" layers at 12 fps while visible. React components in `components/scene/` wrap that library (painted layers, live canvas, island), and each page section composes them under real DOM text. Scroll effects only transform already-painted layers.

**Tech Stack:** Next.js 16.2.9 (static export), React 19, Tailwind v4, next-themes, Canvas 2D, CSS animations; Vitest (unit), Playwright with installed Chrome (e2e), `serve` for the exported site.

**Spec:** `docs/superpowers/specs/2026-12-07-ghibli-journey-redesign-design.md`
**Visual reference:** `taste/ghibli-daylight/index.html` (taste canvas) and `taste/ghibli-daylight/spike-hero.html` (approved spike; port its painters, do not reinvent them).

## Global Constraints

- No WebGL, no 3D or animation-heavy libraries; Canvas 2D, CSS and SVG only. `motion` may stay only where already used for small UI transitions.
- Longest main-thread task under 50 ms on load, on full scroll and on mode toggle; live redraw under 4 ms per frame at 12 fps.
- Painting + animation JavaScript under about 30 KB gzip.
- Soft layers (sky, clouds, field) paint at DPR 1; island and live grass at `min(devicePixelRatio, 1.5)`.
- Lighthouse mobile Performance at least 90.
- All content is DOM text from `lib/data.ts`; that file's content does not change.
- WCAG AA contrast for all text; visible keyboard focus; `prefers-reduced-motion` shows still scenes with no animation.
- Palette (taste): ground `#fefff9`, cream `#faeed8`, sky `#2878a3`, sky-pale `#bfe4f5`, blush `#f0abb0`, ink `#224053`, plum `#643a6c`, meadow `#a9d159`, roof `#e17a66`, flower `#f585cf`. No pure `#000`/`#fff`, no 1px grey borders, corners at least 12px, no glass blur.
- Type: Fraunces (SOFT 100) headings, Source Serif 4 body, Geist Mono tags and dates.
- Cards: `#fefff9`, radius 24, shadow `0 18px 40px rgba(34,64,83,.14)`; at night `#e9e8f6` with ink `#1b2747`.
- Nothing copied from Studio Ghibli (no castle, characters, logos, images).
- Default mode is day; the visitor's choice persists (next-themes, `defaultTheme="light"`, `enableSystem={false}`).
- UI copy stays English.
- Work on branch `redesign`. Commit only after Ivan has said commits are fine; never add a Claude attribution or Co-Authored-By trailer.

## Review Focus

1. **Jumping straight to a far section** (nav link to Contact, or reload mid-page): the landing scene must paint even though earlier sections never came near the viewport, without a long task. Test in Task 9.
2. **Toggling mode before night layers are ready** (click within the first second): the night scene appears complete, never blank or half-painted. Test in Task 4.
3. **Viewport resize or phone rotation mid-page**: layers repaint at the new size and become ready again; nothing stays stretched or blank. Test in Task 4.
4. **Reduced motion**: no live canvas keeps redrawing and no CSS animation runs, but every scene is fully painted. Test in Task 4 (live canvas) and Task 6 (islands bob).
5. **JavaScript disabled or slow**: every section's text is readable over the CSS gradient placeholders. Test in Task 10.

---

## File Structure

```
lib/paint/rng.ts          seeded random
lib/paint/canvas.ts       DPR caps, sizeCanvas
lib/paint/color.ts        contrast ratio (tests and palette checks)
lib/paint/palettes.ts     Mode, ScenePalette, PALETTES, SKY_HIGH, FLOWER_TAGS, CARD
lib/paint/brushes.ts      dab, grain, sky, cloud, far clouds, cloud bank, meadow (generator jobs)
lib/paint/island.ts       flying/landed island painter and its live fx
lib/paint/grass.ts        wind, seedGrass, drawGrass
lib/paint/scheduler.ts    sliced idle paint queue (singleton paintQueue)
lib/paint/live.ts         12 fps live loop
lib/scene/scroll.ts       progress, lerpPath, LIFTOFF
lib/scene/hooks.ts        useSceneMode, useNearViewport, useStableSize, useReducedMotion
components/scene/painted-layers.tsx
components/scene/live-canvas.tsx
components/scene/island.tsx
components/scene/birds.tsx, fireflies.tsx
components/hero.tsx, companion-house.tsx, projects.tsx, project-island.tsx,
components/skills.tsx, journey.tsx, contact.tsx, footer.tsx, nav.tsx, theme-toggle.tsx
app/layout.tsx, app/page.tsx, app/globals.css
tests/unit/*.test.ts      Vitest
tests/e2e/*.spec.ts       Playwright (+ tests/e2e/helpers.ts)
```

Deleted by the end: `components/ui/shader-background.tsx`, `components/section-shader.tsx`, `components/hero-masonry.tsx`, `components/ui/card-stack.tsx`, `components/ui/spotlight-card.tsx`, `components/project-deck.tsx`, `components/grain-overlay.tsx`, `components/experience.tsx`, `components/experience-timeline.tsx`, `components/education.tsx`, `components/awards.tsx`, plus any `components/ui/*` left unused.

---

### Task 1: Test tooling

**Files:**
- Modify: `package.json` (devDependencies `vitest`, `@playwright/test`, `serve`; scripts)
- Create: `vitest.config.ts`, `playwright.config.ts`, `tests/e2e/helpers.ts`, `tests/e2e/smoke.spec.ts`
- Modify: `.gitignore` (`test-results/`, `playwright-report/`)

**Interfaces:**
- Produces: scripts `test:unit` (`vitest run`), `test:e2e` (`playwright test`); Playwright projects `desktop` (1440×900) and `mobile` (390×844, `isMobile`, `hasTouch`), both `channel: "chrome"` (no browser download); webServer `npm run build && npx serve out -l 4173`, baseURL `http://localhost:4173`.
- Produces in `tests/e2e/helpers.ts`:
  - `trackLongTasks(page: Page): Promise<void>` (init script: `PerformanceObserver` on `longtask`, durations pushed to `window.__longTasks`)
  - `longestTask(page: Page): Promise<number>`
  - `collectConsoleErrors(page: Page): string[]` (live array of console `error` texts and page errors)
  - `throttleCpu(page: Page, rate: number): Promise<void>` (CDP `Emulation.setCPUThrottlingRate`)
  - `firstLoadJsGzip(page: Page): Promise<number>` (loads `/`, sums `zlib.gzipSync` sizes of every JS response body)
  - `tests/e2e/baseline.json` = `{ "firstLoadJsGzip": <bytes measured on the current site> }`

- [ ] **Step 1: Install dev dependencies**

Run: `npm i -D vitest @playwright/test serve`
Expected: installs without errors; no Playwright browser download needed (`channel: "chrome"`).

- [ ] **Step 2: Write `tests/e2e/smoke.spec.ts`**

```ts
test("home renders with no console errors", async ({ page }) => {
  const errors = collectConsoleErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Ivan Jehuda Angi");
  expect(errors).toEqual([]);
});
```

- [ ] **Step 3: Run it against the current site**

Run: `npm run test:e2e -- smoke`
Expected: PASS on both projects (the current site already renders the name in an h1).

- [ ] **Step 4: Record the old site's first-load JS** with a one-off spec that writes `firstLoadJsGzip` to `tests/e2e/baseline.json` (desktop project), then delete that one-off spec.

- [ ] **Step 5: Add a trivial Vitest sanity file and run `npm run test:unit`**

Expected: Vitest runs and reports 1 passed (delete the sanity file in Task 2 once real tests exist).

- [ ] **Step 6: Commit** `chore: add Vitest and Playwright tooling`

---

### Task 2: Paint core (pure library)

**Files:**
- Create: `lib/paint/rng.ts`, `canvas.ts`, `color.ts`, `palettes.ts`, `scheduler.ts`, `live.ts`, `grass.ts`
- Test: `tests/unit/rng.test.ts`, `palettes.test.ts`, `scheduler.test.ts`, `live.test.ts`, `grass.test.ts`

**Interfaces:**
- Produces:
  - `rng(seed: number): () => number` (Park–Miller as in the spike; values in [0, 1))
  - `SOFT_DPR = 1`, `crispDpr(): number` (= `Math.min(1.5, devicePixelRatio || 1)`), `sizeCanvas(c: HTMLCanvasElement, w: number, h: number, dpr: number): CanvasRenderingContext2D`
  - `contrast(a: string, b: string): number` (WCAG ratio for `#rrggbb`)
  - `type Mode = "day" | "night"`, `type CloudTones = { lit: string; body: string; shade: string }`, `type ScenePalette = { sky: [number, string][]; cloud: CloudTones; cloudFar: CloudTones; streak: string; field: [string, string, string]; haze: string; flowers: string[]; grass: string[] }`
  - `PALETTES: Record<Mode, ScenePalette>` (values copied from `PAL` in `spike-hero.html`)
  - `SKY_HIGH: Record<Mode, [number, string][]>` = day `[[0,"#2878a3"],[.5,"#56aab4"],[1,"#bfe4f5"]]`, night `[[0,"#0d1834"],[.6,"#1b2f5e"],[1,"#34497f"]]`
  - `CARD: Record<Mode, { bg: string; ink: string; soft: string }>` = day `{ bg: "#fefff9", ink: "#224053", soft: "#643a6c" }`, night `{ bg: "#e9e8f6", ink: "#1b2747", soft: "#4a3a66" }`
  - `FLOWER_TAGS: Record<Mode, { bg: string; ink: string }[]>` (6 pastel pairs per mode, chosen to pass the test below)
  - `type PaintJob = Generator<void, void, void>`; `createPaintQueue(opts?: { idle?: (cb: (deadline?: { timeRemaining(): number }) => void) => void; now?: () => number; sliceMs?: number }): PaintQueue` where `PaintQueue = { add(key: string, jobs: (() => PaintJob)[]): void; flush(match?: (key: string) => boolean): void; cancel(key: string): void; pending(): string[] }`; `paintQueue` singleton with `sliceMs = 8`. Adding an existing key replaces its pending jobs. Jobs run in insertion order; a slice runs job steps until `sliceMs` has elapsed, then yields to the next idle callback.
  - `LIVE_FPS = 12`; `createLiveLoop(draw: (t: number) => void, opts?: { fps?: number; raf?: (cb: (now: number) => void) => number; caf?: (id: number) => void }): { start(): void; stop(): void; drawOnce(): void; readonly running: boolean }`
  - `wind(t: number, x: number): number` (spike formula); `type Grass = { blades: Blade[]; blooms: Bloom[] }`; `seedGrass(w: number, h: number, seed: number, band: { top: number; bottom: number }): Grass` (clumped, depth-scaled, as the spike's second version); `drawGrass(ctx: CanvasRenderingContext2D, g: Grass, t: number, p: ScenePalette): void` (batched by colour and width)

- [ ] **Step 1: Write the failing tests**

```ts
// rng.test.ts
test("same seed, same sequence; values in [0,1)", () => {
  const a = rng(7), b = rng(7);
  const xs = Array.from({ length: 50 }, a);
  expect(xs).toEqual(Array.from({ length: 50 }, b));
  expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
});

// palettes.test.ts
test.each(["day", "night"] as const)("%s card text passes AA", (m) => {
  expect(contrast(CARD[m].ink, CARD[m].bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(CARD[m].soft, CARD[m].bg)).toBeGreaterThanOrEqual(4.5);
});
test.each(["day", "night"] as const)("%s flower tags pass AA", (m) => {
  for (const t of FLOWER_TAGS[m]) expect(contrast(t.ink, t.bg)).toBeGreaterThanOrEqual(4.5);
});

// scheduler.test.ts  (fake idle queue + fake clock advancing 3 ms per job step)
test("runs jobs in insertion order across keys");
test("re-adding a key replaces its pending jobs");
test("flush(match) completes only matching keys synchronously");
test("a 10-step job at 3 ms/step with sliceMs 8 needs at least 3 idle callbacks");

// live.test.ts (fake raf at 60 Hz, now in ms)
test("draws 12 times in one simulated second", ...);           // expect 12 (±1)
test("stop() halts drawing; drawOnce() draws exactly once", ...);

// grass.test.ts
test("seedGrass is deterministic and roots stay inside the band", ...);
test("wind stays within [-1, 1]", ...);                          // sample t 0..60, x 0..3000
```

- [ ] **Step 2: Run** `npm run test:unit` — Expected: FAIL (modules missing).
- [ ] **Step 3: Implement the modules** with the signatures above, porting logic from `spike-hero.html` (`rng`, `sizeCanvas`, `PAL`, `wind`, `seedForeground`/`drawFront` grass part, the 12 fps throttle). Pick `FLOWER_TAGS` pastels from the palette (pale tints of `#f585cf`, `#f0abb0`, `#a9d159`, `#bfe4f5`, `#e6d24a`, `#a99ad6`) with taste ink.
- [ ] **Step 4: Run** `npm run test:unit` — Expected: all PASS.
- [ ] **Step 5: Commit** `feat(paint): seeded rng, palettes, sliced paint queue, live loop, grass`

---

### Task 3: Brushes and the island painter

**Files:**
- Create: `lib/paint/brushes.ts`, `lib/paint/island.ts`
- Test: `tests/unit/brushes.test.ts` (shape only; pixels are checked visually in Task 5)

**Interfaces:**
- Consumes: Task 2 (`rng`, `ScenePalette`, `CloudTones`, `PaintJob`).
- Produces (every painter takes an already-sized context and is a generator that yields between costly parts, at least every 400 dabs and after every blurred fill):
  - `dab(ctx, x, y, rx, ry, color: string, alpha: number, rot?: number): void`
  - `grain(ctx, w, h, alpha: number, seed?: number): void` (overlay; full-bleed layers only) and `grainAtop(ctx, w, h, seed: number): void` (source-atop speckle; for layers with transparency)
  - `paintSky(ctx, w, h, stops: [number, string][], o: { night: boolean; streak: string; seed: number; moon?: { x: number; y: number } }): PaintJob`
  - `cloud(ctx, cx, cy, w, h, r: () => number, tones: CloudTones): void` (single-silhouette cloud from the spike)
  - `paintFarClouds(ctx, w, h, p: ScenePalette, horizon: number): PaintJob` (wraps horizontally for the drift strip)
  - `paintCloudBank(ctx, w, h, p: ScenePalette, horizon: number): PaintJob`
  - `paintMeadow(ctx, x0, y0, w, h, p: ScenePalette, o: { density: number; seed: number; drifts?: number }): PaintJob`
  - `ISLAND_BOX = { w: 400, h: 440 }`; `type IslandAnchors = { chimney: [number, number]; hub: [number, number]; fall: [number, number] | null }`
  - `paintIsland(ctx, size: number, mode: Mode, variant: "flying" | "landed", seed?: number): Generator<void, IslandAnchors, void>` ("landed": rock buried, no hanging roots or waterfall, grass skirt at the base, `fall: null`)
  - `drawIslandFx(ctx, size: number, a: IslandAnchors, t: number, mode: Mode): void` (sails at 8 positions per turn, smoke puffs, waterfall when `a.fall`)

- [ ] **Step 1: Write failing tests** in `brushes.test.ts` using a recording stub context (a Proxy that counts calls):

```ts
test("paintIsland returns anchors inside ISLAND_BOX and fall=null when landed", ...);
test("paintMeadow yields at least once per 400 dabs", ...);   // density chosen to give ~2000 dabs → ≥ 5 yields
test("painters are deterministic: same seed, same call log", ...);
```

- [ ] **Step 2: Run** `npm run test:unit -- brushes` — Expected: FAIL.
- [ ] **Step 3: Port** the painters from `spike-hero.html` (`paintSky`, `paintFar`, `paintBank`, `paintMeadow`, `cloud`, `paintIsland`, `drawFx`) into these signatures, converting to generators and adding the `landed` variant.
- [ ] **Step 4: Run** `npm run test:unit` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(paint): brushes and island painter as sliced jobs`

---

### Task 4: Theme foundation and scene components

**Files:**
- Modify: `app/layout.tsx` (add Fraunces via `next/font/google` with `axes: ["SOFT", "opsz"]`, variable `--font-fraunces`; `ThemeProvider defaultTheme="light" enableSystem={false}`; remove `GrainOverlay`)
- Modify: `app/globals.css` (replace `:root`/`.dark` tokens with the taste palette; `--font-display: var(--font-fraunces)`; add `.layer` / `.layer.ready.on` rules and `prefers-reduced-motion` block from the spike; drop the shader and recede helpers)
- Create: `lib/scene/hooks.ts`, `components/scene/painted-layers.tsx`, `components/scene/live-canvas.tsx`, `components/scene/island.tsx`, `components/scene/birds.tsx`, `components/scene/fireflies.tsx`
- Modify: `components/theme-toggle.tsx` (sun/moon button from the spike, `aria-label="Switch between day and night"`)
- Test: `tests/e2e/scene.spec.ts`, route-free: exercised through the hero in Task 5, so this task's e2e uses a temporary `app/page.tsx` that renders one `PaintedLayers` sky + one `LiveCanvas` grass + `ThemeToggle` (replaced in Task 5)

**Interfaces:**
- Consumes: Tasks 2–3.
- Produces:
  - `useSceneMode(): Mode` (`resolvedTheme === "dark"` → `"night"`)
  - `useNearViewport(ref: RefObject<Element>, margin = "100% 0px"): boolean` (latches true once near)
  - `useStableSize(ref: RefObject<Element>): { w: number; h: number }` (ResizeObserver, 150 ms debounce, updates only on a real change)
  - `useReducedMotion(): boolean`
  - `<PaintedLayers id: string; paint: (ctx, w, h, mode: Mode) => PaintJob; dpr?: "soft" | "crisp"; className?: string />` renders two canvases (`data-mode="day"|"night"`, class `layer`), queues `id:day` and `id:night` on `paintQueue` once near the viewport (active mode first), adds `ready` when a mode finishes, `on` for the active mode; on mode change calls `paintQueue.flush(k => k === \`${id}:${mode}\`)` before showing; repaints both on size change.
  - `<LiveCanvas setup?: (w, h) => void; draw: (ctx, w, h, t: number, mode: Mode) => void; className?: string />` crisp DPR, runs `createLiveLoop` only while intersecting, document visible and not reduced motion; reduced motion → `drawOnce()`; increments `data-frames` on each draw.
  - `<Island size: number; variant: "flying" | "landed"; className?: string />` = `PaintedLayers` (crisp, `paintIsland`) + `LiveCanvas` (`drawIslandFx`).
  - `<Birds />` (day only, CSS) and `<Fireflies count={22} />` (night only, CSS), both `aria-hidden`.

- [ ] **Step 1: Write failing e2e tests** in `scene.spec.ts`:

```ts
test("painted layers become ready without long tasks", async ({ page }) => {
  await trackLongTasks(page); await page.goto("/");
  await expect(page.locator('canvas.layer.ready.on')).toHaveCount(1, { timeout: 5000 });
  expect(await longestTask(page)).toBeLessThan(50);
});
test("toggle before night is ready shows a complete night scene", async ({ page }) => {
  await page.goto("/"); await page.getByRole("button", { name: /day and night/ }).click();
  await expect(page.locator('canvas.layer.ready.on[data-mode="night"]')).toHaveCount(1);
  await expect(page.locator("html")).toHaveClass(/dark/);
});
test("mode choice persists across reload", ...);               // reload → html still .dark
test("resize repaints and layers are ready again", ...);        // setViewportSize 1440→1000 → ready.on count back to 1, canvas width matches
test("reduced motion: live canvas draws once and stops", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" }); await page.goto("/");
  const f1 = await page.locator("[data-frames]").getAttribute("data-frames");
  await page.waitForTimeout(1000);
  expect(await page.locator("[data-frames]").getAttribute("data-frames")).toBe(f1);
});
test("live canvas keeps drawing when motion is allowed", ...);  // data-frames grows by ≥ 8 in 1 s (desktop)
```

- [ ] **Step 2: Run** `npm run test:e2e -- scene` — Expected: FAIL.
- [ ] **Step 3: Implement** the hooks and components above, the theme changes in `layout.tsx` and `globals.css`, and the temporary test page.
- [ ] **Step 4: Run** `npm run test:e2e -- scene` and `npm run test:unit` — Expected: PASS.
- [ ] **Step 5: Commit** `feat(scene): taste tokens, Fraunces, painted and live canvas components`

---

### Task 5: Hero, lift-off and the companion house

**Files:**
- Create: `lib/scene/scroll.ts`, `components/companion-house.tsx`
- Modify: `components/hero.tsx` (rewrite), `app/page.tsx` (real section order: Nav placeholder kept, Hero, then old sections until replaced)
- Test: `tests/unit/scroll.test.ts`, `tests/e2e/hero.spec.ts`

**Interfaces:**
- Consumes: Task 4 components, Task 3 painters, `profile` from `lib/data.ts`.
- Produces:
  - `LIFTOFF = { stageVh: 180, stageVhNarrow: 130, liftVh: 80 }`
  - `progress(scrollY: number, start: number, length: number): number` (clamped 0..1)
  - `type PathPoint = { at: number; x: number; y: number; scale: number }`; `lerpPath(points: PathPoint[], p: number): { x: number; y: number; scale: number }` (linear between neighbours, clamps outside)
  - `COMPANION_PATH: PathPoint[]` (x,y as viewport fractions; rises over projects, descends through skills and journey, ends at the landing house)
  - `<Hero />` with `id="hero"`; `<CompanionHouse />` (fixed, hidden below 900px and while hero progress < 1 or landing is in view)

- [ ] **Step 1: Write failing tests**

```ts
// scroll.test.ts
test("progress clamps to [0,1] and is linear inside", () => {
  expect(progress(-10, 0, 100)).toBe(0); expect(progress(50, 0, 100)).toBe(.5); expect(progress(500, 0, 100)).toBe(1);
});
test("lerpPath hits points exactly and interpolates between", ...);

// hero.spec.ts
test("hero copy and actions", ...);   // h1 "Ivan Jehuda Angi", tagline from profile.tagline, links "View projects" (#projects) and "Download CV" (profile.cvUrl, download attr)
test("lift-off moves the ground down and fades the copy", ...);   // scroll 80vh → ground layer transform translateY > 0; copy opacity < 0.5
test("companion house appears after lift-off on desktop and never on mobile", ...);
test("hero load stays under the long-task budget at 4× CPU", async ({ page }) => {
  await trackLongTasks(page); await throttleCpu(page, 4); await page.goto("/");
  await expect(page.locator("#hero canvas.layer.ready.on")).not.toHaveCount(0, { timeout: 15000 });
  expect(await longestTask(page)).toBeLessThan(50);
});
```

- [ ] **Step 2: Run** unit and e2e for these files — Expected: FAIL.
- [ ] **Step 3: Implement** `scroll.ts`, the hero (layers and composition as in the spike: sky, far drift strip, ground with bank and meadow, `Island` flying at the spike's size and position rules, `LiveCanvas` grass band, birds, fireflies, copy with the sky-patch scrim), the sticky lift-off (scroll-driven CSS `animation-timeline: view()` where supported, rAF-throttled scroll fallback; transforms only), and the companion. Remove the temporary page from Task 4.
- [ ] **Step 4: Run** tests — Expected: PASS. Then shoot `desktop` and `mobile` screenshots, day and night, and compare against `spike-hero.html`; fix visible differences before moving on.
- [ ] **Step 5: Commit** `feat(hero): painted flying-house hero with lift-off and companion`

---

### Task 6: Projects above the clouds

**Files:**
- Create: `components/project-island.tsx`
- Modify: `components/projects.tsx` (rewrite)
- Delete: `components/project-deck.tsx`, `components/ui/card-stack.tsx`, `components/ui/spotlight-card.tsx`
- Modify: `public/photos/hifi-robot.png` → add `hifi-robot.webp`, `talk-active-macaw.webp` (ffmpeg, width = 2× largest display size); update imports in `lib/data.ts` (paths only)
- Test: `tests/e2e/projects.spec.ts`

**Interfaces:**
- Consumes: `projects` from `lib/data.ts` (fields `title, description, tags, links, image?, logo?, featured?`), `CARD`, `Island`-style rock painter (`paintIsland` is for the house; project rocks use a new `paintRock(ctx, size, mode, seed): PaintJob` added to `lib/paint/island.ts`).
- Produces: `<Projects />` with `id="projects"`; `<ProjectIsland project index />`.

- [ ] **Step 1: Write failing e2e tests**

```ts
test("one card per project, in data order", ...);          // count === projects.length, titles match
test("GitHub links are icon-only with an accessible name", ...); // a[href*="github.com"] has aria-label
test("mascots render as webp", ...);                        // img[src$=".webp"] for Hi-Fi and Talk-Active
test("islands do not bob under reduced motion", ...);       // computed animation-name === "none"
test("card text passes contrast in both modes", ...);       // getComputedStyle color/background → contrast ≥ 4.5 (import contrast from lib/paint/color)
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the band (painted `SKY_HIGH` sky + lit cloud sea along the bottom via `PaintedLayers`), zig-zag islands (two columns ≥ 1024px, one column below), featured Hi-Fi on the largest rock, mascots standing on the rock beside the card, logo beside the title, tags and right-aligned links as today, bob via CSS with per-card `animation-delay`.
- [ ] **Step 4: Run** tests and screenshots (desktop/mobile × day/night) — Expected: PASS, visually consistent with the taste canvas Application card.
- [ ] **Step 5: Commit** `feat(projects): project islands above the clouds`

---

### Task 7: Skills through the clouds

**Files:**
- Modify: `components/skills.tsx` (rewrite)
- Test: `tests/e2e/skills.spec.ts`

**Interfaces:**
- Consumes: `skillGroups`, `FLOWER_TAGS`, `paintCloudBank`, `paintMeadow`, `LiveCanvas` + `seedGrass`/`drawGrass`.
- Produces: `<Skills />` with `id="skills"`.

- [ ] **Step 1: Write failing e2e tests**

```ts
test("one flower bed per skill group with every item", ...);   // headings === skillGroups.map(g => g.category); item counts match
test("tag text passes contrast in both modes", ...);
test("long items wrap inside their bed without overflow", ...); // "Server-Sent Events (real-time verification progress)": element.scrollWidth <= clientWidth
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the cloud-wall transition at the top of the band (two `PaintedLayers` cloud banks with different scroll parallax), a top-down meadow backdrop, beds as rounded cream cards with category in Fraunces and items as `FLOWER_TAGS` pills (cycling), and a short live grass fringe at the bottom.
- [ ] **Step 4: Run** tests and screenshots — Expected: PASS.
- [ ] **Step 5: Commit** `feat(skills): flower beds in the meadow`

---

### Task 8: Journey path (experience, education, awards)

**Files:**
- Create: `components/journey.tsx`
- Delete: `components/experience.tsx`, `components/experience-timeline.tsx`, `components/education.tsx`, `components/awards.tsx`
- Test: `tests/e2e/journey.spec.ts`

**Interfaces:**
- Consumes: `experience`, `education`, `awards` from `lib/data.ts`.
- Produces: `<Journey />` with `id="experience"` (nav label "Journey").

- [ ] **Step 1: Write failing e2e tests**

```ts
test("signposts follow data order: experience, then education, then awards", ...); // roles/orgs/periods match, newest first as in data
test("every experience point is rendered", ...);
test("mobile shows the path as a left rail with posts to its right", ...);      // mobile project: each post's left > path's right
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** a painted meadow backdrop, an SVG dirt path with turbulence-softened edges winding down the band, signposts (wood) for experience, stone milestones for education, small flags for awards; semantic list markup (`<ol>`).
- [ ] **Step 4: Run** tests and screenshots — Expected: PASS.
- [ ] **Step 5: Commit** `feat(journey): experience, education and awards along a path`

---

### Task 9: Landing (connect), footer and navigation

**Files:**
- Modify: `components/contact.tsx` (rewrite), `components/footer.tsx`, `components/nav.tsx` (rewrite), `app/page.tsx` (final order: Nav, Hero, Projects, Skills, Journey, Contact, Footer, CompanionHouse), `lib/data.ts` (`navLinks` labels/targets only: Work `#projects`, Skills `#skills`, Journey `#experience`, Contact `#contact`)
- Test: `tests/e2e/contact.spec.ts`, `tests/e2e/nav.spec.ts`

**Interfaces:**
- Consumes: `profile`, `Island` (`variant="landed"`), `navLinks`, `ThemeToggle`.
- Produces: `<Contact />` with `id="contact"`, `<Nav />`, `<Footer />`.

- [ ] **Step 1: Write failing e2e tests**

```ts
test("door is the primary action and opens mail", ...);   // link "Say hello" href === `mailto:${profile.email}`
test("mailbox lists email, phone, GitHub and CV", ...);    // LinkedIn only when profile.linkedin is set
test("jumping to Contact paints the landing scene without a long task", async ({ page }) => {
  await trackLongTasks(page); await page.goto("/#contact");
  await expect(page.locator("#contact canvas.layer.ready.on")).not.toHaveCount(0, { timeout: 8000 });
  expect(await longestTask(page)).toBeLessThan(50);
});
test("nav links reach every section and the toggle is in the nav", ...);
test("mobile nav opens a menu and closes on link click", ...);
test("keyboard: every link and button gets a visible focus ring", ...);   // Tab through; outline-style !== "none"
```

- [ ] **Step 2: Run** — Expected: FAIL.
- [ ] **Step 3: Implement** the landed house on the meadow with the door link over the door, the wooden mailbox card, footer under the grass line, the floating cloud-pill nav with mobile menu.
- [ ] **Step 4: Run** all e2e — Expected: PASS.
- [ ] **Step 5: Commit** `feat(contact): landing house, mailbox, footer and nav`

---

### Task 10: Cleanup and performance pass

**Files:**
- Delete: `components/ui/shader-background.tsx`, `components/section-shader.tsx`, `components/hero-masonry.tsx`, `components/grain-overlay.tsx`, unused `components/ui/*`; remove now-unused dependencies (check `react-icons`, `class-variance-authority`, `@radix-ui/react-slot`, `motion`) with `npm uninstall`
- Test: `tests/e2e/perf.spec.ts`, `tests/e2e/nojs.spec.ts`

- [ ] **Step 1: Write failing tests**

```ts
// perf.spec.ts (desktop, and mobile at 4× CPU)
test("full scroll and two mode toggles stay under the long-task budget", ...); // scroll to bottom in 10 steps, toggle twice, longestTask < 50
test("live redraw costs under 4 ms per frame", ...);   // with ?debug in the URL, LiveCanvas writes its rolling average draw time to data-cost (ms, 1 decimal); every data-cost < 4
test("first-load JS is lighter than the old site", ...); // firstLoadJsGzip(page) < baseline.json firstLoadJsGzip
// nojs.spec.ts
test("all section text is readable without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false }); await page.goto("/");
  for (const id of ["hero", "projects", "skills", "experience", "contact"]) await expect(page.locator(`#${id}`)).toBeVisible();
});
```

- [ ] **Step 2: Run** — Expected: FAIL only where real issues remain; fix them (slice jobs finer, lower DPR, trim code).
- [ ] **Step 3: Delete** the old components and dependencies; run `npm run lint`, `npm run build`, `npm run test:unit`, `npm run test:e2e` — Expected: all PASS (the pre-existing `react-hooks/set-state-in-effect` lint error in the old theme toggle disappears with the rewrite).
- [ ] **Step 4: Check the painting budget**: `gzip -c` the minified chunk(s) in `out/_next/static/chunks/` that contain the night palette literal `#77709d` and report their size; if above about 30 KB, trim before continuing.
- [ ] **Step 5: Run Lighthouse** (Chrome DevTools, mobile, on the Vercel preview of `redesign`) — Expected: Performance ≥ 90. Record the score for Ivan.
- [ ] **Step 6: Commit** `chore: remove old shaders and deck, performance pass`, including `taste/` (its `.gitignore` keeps `source.png` out) and the spec and plan; push `redesign` for the Vercel preview and hand Ivan the preview link.
