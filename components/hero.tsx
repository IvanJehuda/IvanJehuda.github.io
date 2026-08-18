import { DownloadSimple, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Reveal } from "@/components/reveal";
import { GradientButton } from "@/components/ui/gradient-button";
import { HeroMasonry } from "@/components/hero-masonry";
import { profile, heroPhotos } from "@/lib/data";

export function Hero() {
  return (
    <section
      id="hero"
      className="relative flex items-start overflow-hidden border-b border-border lg:min-h-[calc(100dvh-4rem)] lg:items-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-accent/30 blur-3xl dark:bg-accent/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-accent-strong/20 blur-3xl dark:bg-accent-strong/15"
      />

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
