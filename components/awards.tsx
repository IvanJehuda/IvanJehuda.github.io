import { Trophy } from "@phosphor-icons/react/dist/ssr";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { awards } from "@/lib/data";

export function Awards() {
  return (
    <div id="awards">
      <SectionHeading title="Awards" />
      <div className="space-y-4">
        {awards.map((award) => (
          <Reveal key={award.title}>
            <div className="paper-surface rounded-2xl border border-accent-soft bg-accent-soft/50 p-6 dark:bg-accent-soft/30">
              <div className="flex items-center gap-2 text-accent">
                <Trophy size={18} weight="fill" />
                <span className="text-sm font-semibold">{award.year}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-ink">
                {award.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {award.description}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
