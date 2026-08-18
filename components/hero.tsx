import { DownloadSimple, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/reveal";
import { GradientButton } from "@/components/ui/gradient-button";
import { HeroMasonry } from "@/components/hero-masonry";
import { SectionShader } from "@/components/section-shader";
import { profile, heroPhotos } from "@/lib/data";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex items-start overflow-hidden border-b border-border lg:min-h-[calc(100dvh-4rem)] lg:items-center"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <SectionShader variant="waves" interactive className="absolute inset-0" />
        {/* The via stop is pinned at 58%, where the text column ends and the
            photographs begin. Left of it the ground sits just above the floor
            at which ink-muted still clears WCAG AA over the strongest tone in
            the ramp (measured: 0.60 light, 0.35 dark), so the field reads as
            far as it can without costing legibility. Right of it nothing but
            photographs sits there, so it opens up. Below lg the layout stacks
            and text runs full width, hence no tail drop off the small screens. */}
        <div className="absolute inset-0 bg-linear-to-r from-bg/74 via-bg/70 via-58% to-bg/70 lg:to-bg/6 dark:from-bg/48 dark:via-bg/44 dark:to-bg/44 dark:lg:to-bg/4" />
        {/* Without this the field would meet the section border on a hard line. */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-bg" />
      </div>

      <div className="relative grid w-full gap-12 py-12 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-8 lg:py-0">
        <div className="px-6 md:px-8 lg:py-12 lg:pl-[calc((100vw-64rem)/2+2rem)] lg:pr-0">
          <Reveal>
            <p className="text-sm font-medium text-accent">
              {profile.role}, {profile.location}
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h1 className="mt-4 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink md:text-6xl">
              {profile.name}
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-muted">
              {profile.heroSubtext}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <GradientButton asChild>
                <a href="#projects">
                  View Projects
                  <ArrowRight size={16} weight="bold" />
                </a>
              </GradientButton>
              <a
                href={profile.cvUrl}
                download
                className="flex items-center gap-2 rounded-full border border-border px-9 py-4 text-base font-medium text-ink transition-colors hover:border-accent hover:text-accent"
              >
                <DownloadSimple size={16} weight="bold" />
                Download CV
              </a>
            </div>
          </Reveal>
        </div>

        <div className="px-6 md:px-8 lg:px-0">
          <Reveal delay={0.2}>
            <HeroMasonry images={heroPhotos} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
