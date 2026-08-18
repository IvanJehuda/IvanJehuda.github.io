import { Container } from "@/components/ui/container";
import { profile } from "@/lib/data";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-soft">
      <Container className="flex flex-col items-center gap-2 py-8 text-center text-sm text-ink-muted md:flex-row md:justify-between md:text-left">
        <p>
          © {year} {profile.name}.
        </p>
        <a href="#hero" className="transition-colors hover:text-accent">
          Back to top
        </a>
      </Container>
    </footer>
  );
}
