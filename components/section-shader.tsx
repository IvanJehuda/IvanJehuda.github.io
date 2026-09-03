"use client";

import { useMemo } from "react";
import { useTheme } from "next-themes";
import { useReducedMotion } from "motion/react";
import {
  ShaderBackground,
  meshDrift,
  waves,
  type ShaderColor,
  type ShaderSettings,
  type ShaderVariant,
} from "@/components/ui/shader-background";

/* The shader wants 0..1 triples, the design tokens are authored as hex. */
function rgb(hex: string): ShaderColor {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/* One colourway, shared by both variants, drawn from the warm token family.
   Ordered as a monotonic value ramp because Waves reads it as a vertical
   gradient through palette(): a non-monotonic order folds the ramp back on
   itself and bands visibly.

   The steps are spaced deliberately. An earlier pass sat every light tone
   within ~13 of --bg (#faf5ee) and one step was exactly 0 away from it, which
   made half the ramp invisible no matter what the scrim did. These travel
   roughly 4 / 30 / 68 / 129 away from the page ground, which is enough to read
   while still clearing WCAG AA for ink-muted once the scrim is applied. */
const LIGHT_COLORS: ShaderColor[] = [
  rgb("#fffdf9"), // above --bg rather than level with it, so the quiet end
  rgb("#f7e6cf"), // still carries a little separation of its own
  rgb("#ecd0aa"), // around --accent-soft
  rgb("#d3a068"), // accent, held light enough to sit under dark text
];

const DARK_COLORS: ShaderColor[] = [
  rgb("#100d09"), // a step under --bg, so the vignette has somewhere to go
  rgb("#2b2116"),
  rgb("#4d341c"),
  rgb("#7d4e23"), // embered accent; --accent itself is far too bright here
];

const PRESETS = { waves, "mesh-drift": meshDrift };

/* Cream corners dirty quickly under a vignette; a near-black ground takes a
   deep one and gains depth from it. Waves carries its own horizon so it needs
   less help than the blob field does. */
const VIGNETTE: Record<ShaderVariant, { light: number; dark: number }> = {
  waves: { light: 0, dark: 0.3 },
  "mesh-drift": { light: 0.14, dark: 0.5 },
};

export function SectionShader({
  variant,
  interactive = false,
  overrides,
  className,
}: {
  variant: ShaderVariant;
  /* Lets the pointer disturb the field. Off by default: it registers window
     pointermove and a capturing scroll listener, which is not worth paying for
     on a section the reader mostly scrolls past. */
  interactive?: boolean;
  /* Moves this instance's field without giving it a different variant, so two
     sections can share a shader and still read as separate compositions.

     Geometry only, deliberately. timeScale and drift are recomputed below to
     honour reduced motion, and colour is owned by the token ramps above; both
     would be silently overridable if this took the whole preset.

     Pass a module-scope constant. The memo below keys on it, so an object
     literal built during render would rebuild the settings every pass and
     restart the field. */
  overrides?: Partial<
    Pick<ShaderSettings, "seed" | "rotate" | "offsetX" | "offsetY" | "scale">
  >;
  className?: string;
}) {
  const { resolvedTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  // The canvas markup is theme-independent, so it renders the same on the
  // server and on the first client pass. Only the uniforms below differ, and
  // they are applied from an effect that never runs during SSR. Gating the
  // element on resolvedTheme instead would hydration-mismatch: next-themes
  // seeds from localStorage, so the client knows the theme on render one while
  // the server still has undefined.
  const isDark = resolvedTheme === "dark";

  const settings = useMemo(() => {
    const preset = PRESETS[variant];
    return {
      ...preset,
      ...overrides,
      colors: isDark ? DARK_COLORS : LIGHT_COLORS,
      colorCount: 4,
      vignette: isDark ? VIGNETTE[variant].dark : VIGNETTE[variant].light,
      // GrainOverlay already grains the whole page, so the builder's own grain
      // is dropped. Dark mode keeps a whisper purely as dither, since the long
      // low-value ramp bands without it.
      grain: isDark ? 0.03 : 0,
      // Reduced motion: freeze. timeScale 0 makes the component draw a single
      // frame and park the rAF loop rather than idling on it, and a field that
      // chases the pointer is exactly what that preference asks us not to do.
      cursorEnabled: interactive && !reduceMotion,
      timeScale: reduceMotion ? 0 : preset.timeScale,
      drift: reduceMotion ? 0 : preset.drift,
    };
  }, [variant, interactive, overrides, isDark, reduceMotion]);

  return <ShaderBackground className={className} settings={settings} />;
}
