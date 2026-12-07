import { SEAM, SKILLS_WALL as WALL } from "@/lib/scene/layout";
import { SkillsBackdrop, SkillsFringe } from "@/components/scene/skills-scene";
import { skillGroups } from "@/lib/data";

/* Pastel pills that read as flower colours, each holding ink at well over 4.5:1. */
const PETALS = [
  "bg-[#fbe3f0] dark:bg-[#e2d9f1]",
  "bg-[#eef5dc] dark:bg-[#d9e6e2]",
  "bg-[#e3f1f8] dark:bg-[#d6e0f2]",
  "bg-[#f8f1c8] dark:bg-[#ece6cf]",
  "bg-[#ece8f7] dark:bg-[#dcd7f0]",
  "bg-[#fbe4e5] dark:bg-[#ead9e6]",
];
const BUDS = ["#f585cf", "#a9d159", "#56aab4", "#e6d24a", "#a99ad6", "#f0abb0"];

export function Skills() {
  return (
    <section id="skills" className="relative z-10 overflow-hidden pb-44" style={{ marginTop: -SEAM, paddingTop: SEAM + WALL + 40 }}>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(transparent,transparent_140px,#f4e4e8_250px,#f4e4e8_520px,#cfe39a_700px,#b4d66a_55%,#8fbf4f)] dark:bg-[linear-gradient(transparent,transparent_140px,#6e6fa3_250px,#6e6fa3_520px,#33504f_700px,#2a4644_55%,#203836)]" />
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
                <span aria-hidden="true" className="size-3 rounded-full" style={{ background: BUDS[gi % BUDS.length], boxShadow: `0 0 0 4px ${BUDS[gi % BUDS.length]}33` }} />
                {group.category}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.items.map((item, i) => (
                  <li key={item} className={`rounded-full px-3 py-1.5 text-sm leading-snug text-ink ${PETALS[(gi + i) % PETALS.length]}`}>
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
