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

/* A wooden sign standing on the path where a new stretch begins. */
function Waymark({ children }: { children: string }) {
  return (
    <li className="relative z-10 flex justify-start md:justify-center">
      <span className="font-display inline-flex items-center rounded-xl bg-[#93634d] px-5 py-2 text-lg font-semibold text-[#fff0db] shadow-[0_10px_20px_rgb(34_64_83/0.25)] dark:bg-[#4a3b4a] dark:text-[#e6e2f7]">
        {children}
      </span>
    </li>
  );
}

function Stop({ side, kind, title, place, period, children }: {
  side: "left" | "right";
  kind: "post" | "stone" | "flag";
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

export function Journey() {
  let n = 0;
  const side = () => (n++ % 2 === 0 ? "left" : "right");
  return (
    <section id="experience" className="relative overflow-hidden py-28">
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
          <Waymark>Experience</Waymark>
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
          <Waymark>Education</Waymark>
          {education.map((item) => (
            <Stop key={item.school} side={side()} kind="stone" title={item.degree} place={item.school} period={item.period}>
              {item.notes && <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{item.notes}</p>}
            </Stop>
          ))}
          <Waymark>Awards</Waymark>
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
