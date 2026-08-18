import type { IconType } from "react-icons";
import {
  SiCss,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGit,
  SiGithubactions,
  SiGitlab,
  SiGooglegemini,
  SiHtml5,
  SiJavascript,
  SiK6,
  SiLangchain,
  SiNextdotjs,
  SiNodedotjs,
  SiOllama,
  SiPydantic,
  SiPytest,
  SiPython,
  SiPytorch,
  SiReact,
  SiRender,
  SiSqlite,
  SiStryker,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/reveal";
import { skillGroups } from "@/lib/data";

const skillIcons: Record<string, IconType> = {
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  Python: SiPython,
  "HTML/CSS": SiHtml5,
  "Next.js": SiNextdotjs,
  React: SiReact,
  "Tailwind CSS": SiTailwindcss,
  "Vanilla JS (single-file SPA, no framework)": SiJavascript,
  "CSS Design Tokens": SiCss,
  "Node.js": SiNodedotjs,
  Express: SiExpress,
  FastAPI: SiFastapi,
  Pydantic: SiPydantic,
  SQLite: SiSqlite,
  PyTorch: SiPytorch,
  LangChain: SiLangchain,
  "Google Gemini": SiGooglegemini,
  Ollama: SiOllama,
  Git: SiGit,
  "GitHub Actions": SiGithubactions,
  "GitLab CI": SiGitlab,
  Docker: SiDocker,
  Render: SiRender,
  "Mutation Testing (Stryker)": SiStryker,
  "Load & Stress Testing (k6)": SiK6,
  "pytest (30+ test modules)": SiPytest,
};

function SkillPill({ name }: { name: string }) {
  const Icon = skillIcons[name];

  return (
    <span className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-ink-muted transition-colors duration-200 hover:border-accent hover:bg-accent-soft hover:text-accent-strong">
      {Icon ? (
        <Icon
          size={14}
          className="text-ink-muted/70 transition-colors duration-200 group-hover:text-accent-strong"
        />
      ) : null}
      {name}
    </span>
  );
}

export function Skills() {
  return (
    <section id="skills" className="py-14 md:py-20">
      <Container>
        <Reveal>
          <SectionHeading
            title="Skills"
            subtitle="Tools and methods I reach for across frontend, backend, AI, data, and quality engineering."
          />
        </Reveal>

        <div className="columns-1 gap-x-12 md:columns-2 -mb-10">
          {skillGroups.map((group, i) => (
            <div key={group.category} className="mb-10 break-inside-avoid">
              <Reveal delay={Math.min(i * 0.05, 0.2)}>
                <h3 className="text-sm font-semibold text-ink">{group.category}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <SkillPill key={item} name={item} />
                  ))}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
