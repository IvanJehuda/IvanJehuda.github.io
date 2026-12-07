import type { ReactNode } from "react";
import { JourneyBackdrop } from "@/components/scene/journey-scene";
import { awards, education, experience } from "@/lib/data";

/* A dirt path winding down the band: a darker edge, a lighter worn middle, and edges
   roughened by turbulence so it reads as trodden earth rather than a ruled line. On a
   phone it straightens into a rail down the left. */
function Path() {
  const d = "M50 0 C 22 80, 78 160, 50 250 S 22 420, 50 500 S 78 660, 50 750 S 30 920, 50 1000";
  return (
    <svg aria-hidden="true" viewBox="0 0 100 1000" preserveAspectRatio="none" className="absolute inset-y-0 left-1/2 hidden h-full w-[min(900px,90%)] -translate-x-1/2 md:block">
      <defs>
        <filter id="trodden" x="-20%" y="-5%" width="140%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.06" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
        </filter>
      </defs>
      <g filter="url(#trodden)" fill="none" strokeLinecap="round">
        <path d={d} className="stroke-[#c4a06f] dark:stroke-[#5d5a7c]" strokeWidth="72" vectorEffect="non-scaling-stroke" />
        <path d={d} className="stroke-[#e6cf9f] dark:stroke-[#7d7a9c]" strokeWidth="50" vectorEffect="non-scaling-stroke" />
        <path d={d} className="stroke-[#f1e0b8] dark:stroke-[#8f8cad]" strokeWidth="18" strokeDasharray="2 26" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

type Kind = "post" | "stone" | "flag";

/* Each stretch of the path opens with its own marker, big enough to read as a chapter:
   a wooden sign for work, a milestone for study, a banner for awards. */
const MARKER: Record<Kind, { board: string; text: string; sub: string; legs: string }> = {
  post: {
    board: "rounded-2xl bg-[#93634d] bg-[repeating-linear-gradient(180deg,rgb(255_255_255/0.05)_0_3px,transparent_3px_11px)] dark:bg-[#4a3b4a]",
    text: "text-[#fff0db] dark:text-[#e6e2f7]",
    sub: "text-[#f2dcc0] dark:text-[#cfc8e8]",
    legs: "bg-[#6b4a39] dark:bg-[#352a35]",
  },
  stone: {
    board: "rounded-[32px] bg-[#d7dccd] dark:bg-[#c9c8de]",
    text: "text-ink",
    sub: "text-ink-muted",
    legs: "",
  },
  flag: {
    board: "rounded-t-2xl bg-roof [clip-path:polygon(0_0,100%_0,100%_100%,50%_86%,0_100%)] pb-8",
    text: "text-[#2b1a14] dark:text-ink",
    sub: "text-[#4a2a20] dark:text-ink-muted",
    legs: "bg-[#6b4a39] dark:bg-[#352a35]",
  },
};

function Chapter({ kind, title, sub }: { kind: Kind; title: string; sub: string }) {
  const m = MARKER[kind];
  return (
    <li className="relative z-10 flex flex-col items-center pt-20 md:pt-28">
      <div className={`px-8 py-5 text-center shadow-[0_16px_30px_rgb(34_64_83/0.3)] md:px-12 md:py-6 ${m.board}`}>
        <h3 className={`font-display text-[40px] font-semibold leading-none tracking-[-0.02em] md:text-[56px] ${m.text}`}>{title}</h3>
        <p className={`mt-2.5 font-mono text-xs uppercase tracking-[0.06em] md:text-[13px] ${m.sub}`}>{sub}</p>
      </div>
      {m.legs && (
        <div aria-hidden="true" className="flex w-[46%] max-w-56 justify-between">
          <span className={`h-12 w-2.5 rounded-b ${m.legs}`} />
          {kind === "post" && <span className={`h-12 w-2.5 rounded-b ${m.legs}`} />}
        </div>
      )}
    </li>
  );
}

function Stop({ side, kind, title, place, period, children }: {
  side: "left" | "right";
  kind: Kind;
  title: string;
  place?: string;
  period: string;
  children?: ReactNode;
}) {
  const badge = {
    post: "bg-[#93634d] text-[#fff0db] dark:bg-[#4a3b4a] dark:text-[#e6e2f7]",
    stone: "bg-[#d7dccd] text-ink dark:bg-[#c9c8de]",
    flag: "bg-roof text-[#2b1a14] dark:text-ink",
  }[kind];
  return (
    <li className={`relative z-10 md:w-[44%] ${side === "right" ? "md:ml-auto" : ""}`}>
      <article className="cloud-card p-6">
        <p className={`inline-block rounded-lg px-2.5 py-1 font-mono text-xs tracking-[0.02em] ${badge}`}>{period}</p>
        <h4 className="font-display mt-3 text-xl font-semibold leading-snug text-ink">{title}</h4>
        {place && <p className="mt-0.5 text-[15px] font-semibold text-accent">{place}</p>}
        {children}
      </article>
    </li>
  );
}

/* "Jun 2022 - Dec 2026", "Jun 2025 - Present" → "2022–now" */
function span(periods: string[]) {
  const years = periods.flatMap((p) => p.match(/\d{4}/g) ?? []).map(Number);
  const now = periods.some((p) => /present/i.test(p));
  if (!years.length) return "";
  const lo = Math.min(...years), hi = Math.max(...years);
  return now ? `${lo}–now` : lo === hi ? `${lo}` : `${lo}–${hi}`;
}
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function Journey() {
  let n = 0;
  const side = () => (n++ % 2 === 0 ? "left" : "right");
  return (
    <section id="experience" className="relative overflow-hidden pb-80 pt-28">
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(#8fbf4f,#b4d66a_50%,#8fbf4f)] dark:bg-[linear-gradient(#203836,#2a4644_50%,#203836)]" />
      <JourneyBackdrop />
      <Path />
      {/* the phone rail */}
      <div aria-hidden="true" className="absolute inset-y-0 left-7 w-5 rounded-full bg-[#e6cf9f] shadow-[0_0_0_5px_#c4a06f] md:hidden dark:bg-[#7d7a9c] dark:shadow-[0_0_0_5px_#5d5a7c]" />
      <div className="relative mx-auto max-w-6xl px-5 pl-16 md:px-8">
        <h2 className="font-display text-[40px] font-medium leading-tight tracking-[-0.02em] text-ink md:text-[56px] md:leading-[60px] dark:text-on-sky">
          The Journey
        </h2>
        <p className="mt-3 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted dark:text-on-sky-soft">
          Where the path has led so far: work, study, and a few things picked up along the way.
        </p>
        <ol className="mt-14 space-y-8">
          <Chapter kind="post" title="Experience" sub={`${count(experience.length, "role", "roles")} · ${span(experience.map((e) => e.period))}`} />
          {experience.map((item) => (
            <Stop key={item.role + item.org} side={side()} kind="post" title={item.role} place={item.org} period={item.period}>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-ink-muted">
                {item.points.map((pt) => (
                  <li key={pt} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#a9d159] dark:bg-[#8fa4d6]" />
                    {pt}
                  </li>
                ))}
              </ul>
            </Stop>
          ))}
          <Chapter kind="stone" title="Education" sub={`${count(education.length, "school", "schools")} · ${span(education.map((e) => e.period))}`} />
          {education.map((item) => (
            <Stop key={item.school} side={side()} kind="stone" title={item.degree} place={item.school} period={item.period}>
              {item.notes && <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{item.notes}</p>}
            </Stop>
          ))}
          <Chapter kind="flag" title="Awards" sub={`${count(awards.length, "award", "awards")} · ${span(awards.map((a) => a.year))}`} />
          {awards.map((a) => (
            <Stop key={a.title} side={side()} kind="flag" title={a.title} period={a.year}>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{a.description}</p>
            </Stop>
          ))}
        </ol>
      </div>
    </section>
  );
}
