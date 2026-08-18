import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { Awards } from "@/components/awards";
import { education } from "@/lib/data";

export function Education() {
  return (
    <section id="education" className="py-14 md:py-20">
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title="Education" />
            <div className="divide-y divide-border">
              {education.map((item, i) => (
                <Reveal key={item.school} delay={Math.min(i * 0.05, 0.1)}>
                  <div className="py-5 first:pt-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-base font-semibold tracking-tight text-ink">
                        {item.school}
                      </h3>
                      <span className="text-sm text-ink-muted">{item.period}</span>
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">{item.degree}</p>
                    {item.notes ? (
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        {item.notes}
                      </p>
                    ) : null}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Awards />
        </div>
      </Container>
    </section>
  );
}
