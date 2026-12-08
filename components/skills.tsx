import { SEAM, SKILLS_WALL as WALL } from "@/lib/scene/layout";
import { SkillsBackdrop, SkillsFringe } from "@/components/scene/skills-scene";
import { skillGroups } from "@/lib/data";

/* Each category has its own colour: a dot by its name and a faint tint on its chips.
   Sky, meadow, ochre, slate, teal and clay: the scene's own outdoor colours, not
   pastels. Ink on every tint holds well over 4.5:1. */
const CATEGORY = [
  { dot: "#2878a3", chip: "bg-[#e3eef5] dark:bg-[#d6e0f2]" },
  { dot: "#6aa15f", chip: "bg-[#e6efdf] dark:bg-[#d9e6e2]" },
  { dot: "#c9962f", chip: "bg-[#f4ecd6] dark:bg-[#ece6cf]" },
  { dot: "#3d5566", chip: "bg-[#e5e9ee] dark:bg-[#dde1ea]" },
  { dot: "#3f9aa4", chip: "bg-[#e0f0ef] dark:bg-[#d5e6e8]" },
  { dot: "#b8693c", chip: "bg-[#f3e7dc] dark:bg-[#e9e0d6]" },
];

export function Skills() {
  return (
    <section id="skills" className="relative z-10 overflow-hidden pb-44" style={{ marginTop: -SEAM, paddingTop: SEAM + WALL + 40 }}>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent,transparent_170px,#e6edf1_240px,#e6edf1_290px,#cfe39a_400px,#b4d66a_55%,#8fbf4f)] dark:bg-[linear-gradient(transparent,transparent_170px,#6e6fa3_240px,#6e6fa3_290px,#33504f_400px,#2a4644_55%,#203836)]" />
      <SkillsBackdrop />
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">
        <h2 className="font-display text-[40px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[56px] md:leading-[60px] dark:text-on-sky">
          Skills
        </h2>
        <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted dark:text-on-sky-soft">
          What grows in the garden: languages, frameworks and the habits that keep things working.
        </p>
        <div className="mt-12 columns-1 gap-6 md:columns-2 lg:columns-3">
          {skillGroups.map((group, gi) => (
            <section key={group.category} className="cloud-card mb-6 break-inside-avoid p-6" aria-labelledby={`skill-${gi}`}>
              <h3 id={`skill-${gi}`} className="font-display flex items-center gap-2.5 text-xl font-semibold text-ink">
                <span aria-hidden="true" className="size-3 rounded-[4px]" style={{ background: CATEGORY[gi % CATEGORY.length].dot }} />
                {group.category}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item} className={`rounded-lg px-2.5 py-1.5 font-mono text-[12.5px] leading-snug text-ink ${CATEGORY[gi % CATEGORY.length].chip}`}>
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <SkillsFringe />
    </section>
  );
}
