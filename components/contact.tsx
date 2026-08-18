import {
  EnvelopeSimple,
  Phone,
  GithubLogo,
  LinkedinLogo,
  ArrowRight,
} from "@phosphor-icons/react/dist/ssr";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/reveal";
import { GradientButton } from "@/components/ui/gradient-button";
import { profile } from "@/lib/data";

export function Contact() {
  const socialLinks = [
    profile.github ? { label: "GitHub", url: profile.github, icon: GithubLogo } : null,
    profile.linkedin ? { label: "LinkedIn", url: profile.linkedin, icon: LinkedinLogo } : null,
  ].filter((link): link is { label: string; url: string; icon: typeof GithubLogo } => link !== null);

  return (
    <section id="contact" className="border-t border-border py-16 text-center md:py-24">
      <Container>
        <Reveal>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Let&apos;s build something.
          </h2>
          <p className="mx-auto mt-4 max-w-[50ch] text-base leading-relaxed text-ink-muted">
            Open to opportunities in AI engineering, security research, and software quality.
            Reach out and I&apos;ll get back to you.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <GradientButton asChild>
              <a href={`mailto:${profile.email}`}>
                <EnvelopeSimple size={16} weight="bold" />
                Email Me
                <ArrowRight size={16} weight="bold" />
              </a>
            </GradientButton>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-ink-muted">
            <span className="flex items-center gap-2">
              <Phone size={16} className="text-accent" />
              {profile.phone}
            </span>
            {socialLinks.map(({ label, url, icon: Icon }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 transition-colors hover:text-accent"
              >
                <Icon size={16} />
                {label}
              </a>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
