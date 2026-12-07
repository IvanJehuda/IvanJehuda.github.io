import { ArrowRight, DownloadSimple, EnvelopeSimple, GithubLogo, LinkedinLogo, Phone } from "@phosphor-icons/react/dist/ssr";
import { LANDING_HORIZON as HZ } from "@/lib/scene/layout";
import { LandingBackdrop, LandingGrass } from "@/components/scene/landing-scene";
import { LandingMist } from "@/components/scene/journey-scene";
import { SEAM } from "@/lib/scene/layout";
import { Island } from "@/components/scene/island";
import { Fireflies } from "@/components/scene/ambient";
import { profile } from "@/lib/data";

export function Contact() {
  const rows = [
    { icon: EnvelopeSimple, label: profile.email, href: `mailto:${profile.email}` },
    { icon: Phone, label: profile.phone, href: `tel:${profile.phone.replace(/[^+\d]/g, "")}` },
    profile.github ? { icon: GithubLogo, label: "GitHub", href: profile.github, external: true } : null,
    profile.linkedin ? { icon: LinkedinLogo, label: "LinkedIn", href: profile.linkedin, external: true } : null,
  ].filter(Boolean) as { icon: typeof Phone; label: string; href: string; external?: boolean }[];

  // On a phone the card stacks above the house, so the scene runs taller to keep the
  // horizon (and the house standing on it) below the card.
  return (
    <section id="contact" className="relative z-10 min-h-[1480px] overflow-hidden md:min-h-[max(100svh,760px)]" style={{ marginTop: -SEAM }}>
      {/* the landing's sky fades in over the end of the path, and a band of mist covers the join */}
      <div aria-hidden="true" className="absolute inset-0 [mask-image:linear-gradient(transparent,black_190px)]">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#2878a3,#8fc8e0_40%,#eedee1_58%,#a9d159_58.2%,#6aa15f)] dark:bg-[linear-gradient(#0d1834,#34497f_40%,#77709d_58%,#2e4a4d_58.2%,#1c3034)]" />
        <LandingBackdrop />
      </div>
      <LandingMist />

      {/* the house, landed; its door is the way in */}
      <div
        className="absolute left-1/2 w-(--iw) -translate-x-1/2 [--iw:min(78vw,340px)] md:left-[56%] md:translate-x-0 md:[--iw:min(34vw,420px)]"
        style={{ top: `calc(${HZ * 100}% + 7% - var(--iw) * 0.535)` }}
      >
        <div className="relative">
          <Island id="landing-island" variant="landed" className="w-full" />
          <a
            href={`mailto:${profile.email}`}
            className="group absolute left-[44.2%] top-[38%] h-[10%] w-[6%] rounded-t-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-roof"
          >
            <span className="cloud-card absolute bottom-[calc(100%+14px)] left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap !rounded-full px-4 py-2 text-[15px] font-semibold text-ink transition-transform duration-300 group-hover:-translate-y-1">
              Say hello
              <ArrowRight size={14} weight="bold" />
            </span>
          </a>
        </div>
      </div>

      <LandingGrass />
      <Fireflies className="inset-x-0 bottom-0 top-[50%]" seed={18} />

      {/* pointer-events pass through the empty part of this wrapper to the house and its door */}
      <div className="pointer-events-none relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-32 md:px-8 md:pt-36">
        <div className="cloud-card pointer-events-auto max-w-md p-7">
          <h2 className="font-display text-[36px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[44px]">
            Let&apos;s build something.
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-ink-muted">
            Open to opportunities in AI engineering, security research, and software quality. Knock on the door, or write
            directly.
          </p>
          <ul className="mt-5 space-y-1">
            {rows.map(({ icon: Icon, label, href, external }) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="flex items-center gap-3 rounded-xl px-2 py-2 text-[16px] text-ink transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-roof"
                >
                  <Icon size={20} weight="duotone" className="text-accent" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={profile.cvUrl}
            download
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-[15px] font-semibold text-accent-foreground transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-roof"
          >
            <DownloadSimple size={16} weight="bold" />
            Download CV
          </a>
        </div>
      </div>
    </section>
  );
}
