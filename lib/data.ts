// All portfolio content lives here. Edit freely without touching component code.

import type { StaticImageData } from "next/image";

import hifiRobot from "../public/photos/hifi-robot.webp";
import jejakPasarLogo from "../public/logo/projects/jejakpasar.svg";
import talkActiveMacaw from "../public/photos/talk-active-macaw.webp";
import latihLogo from "../public/logo/projects/latih.png";
import heroPhoto2 from "../public/photos/hero-2.jpg";
import heroPhoto3 from "../public/photos/hero-3.jpeg";
import heroPhoto4 from "../public/photos/hero-4.jpeg";
import heroPhoto6 from "../public/photos/hero-6.png";
import heroPhoto7 from "../public/photos/hero-7.jpeg";
import heroPhoto9 from "../public/photos/hero-9.jpeg";
import heroPhoto10 from "../public/photos/hero-10.jpeg";
import heroPhoto11 from "../public/photos/hero-11.jpeg";

export const profile = {
  name: "Ivan Jehuda Angi",
  role: "Computer Science Student",
  affiliation: "Universitas Indonesia (Fasilkom UI)",
  location: "Jakarta, Indonesia",
  tagline: "Building intelligent systems, and securing the ones we already trust.",
  intro:
    "Third-year Computer Science student at Universitas Indonesia with a strong interest in artificial intelligence and cyber security. Excited by the intersection of theory and practice, and driven by continuous learning to solve problems where intelligent systems meet digital defense.",
  heroSubtext:
    "Third-year Computer Science student at Universitas Indonesia (Fasilkom UI), based in Jakarta, focused on AI and cyber security.",
  email: "ivanjangi@gmail.com",
  phone: "+62 811-8882-435",
  github: "https://github.com/IvanJehuda" as string,
  linkedin: "" as string,
  /* Served straight out of public/, so the path is the URL. All three
     Download CV buttons read this one value. */
  cvUrl: "/curiculum-vitae/cv-ivan.pdf",
} as const;

/* Order here is what HeroMasonry indexes into, so COLUMN_LAYOUT in that
   component has to be kept in step when this list changes length. */
export const heroPhotos = [
  { src: heroPhoto2, alt: "Ivan with a friend at a ferry terminal at night" },
  { src: heroPhoto3, alt: "Ivan posing with friends in front of a city skyline" },
  { src: heroPhoto4, alt: "Ivan and friends seated at a cafe table" },
  {
    src: heroPhoto6,
    alt: "Ivan and the Talk-Active team holding a RISTEK Hackathon 2026 Best Presentation sign at Fasilkom UI",
  },
  {
    src: heroPhoto7,
    alt: "Ivan and the Hi-Fi team in matching mascot shirts, holding their Tech Wizard Award certificate at Fasilkom UI",
  },
  { src: heroPhoto9, alt: "Ivan and friends gathered around laptops during a late-night work session" },
  { src: heroPhoto10, alt: "Ivan and friends posing on the wall at an indoor bouldering gym" },
  { src: heroPhoto11, alt: "Ivan and friends over rice bowls at a Japanese diner" },
];

export type SkillGroup = {
  category: string;
  items: string[];
};

export const skillGroups: SkillGroup[] = [
  { category: "Languages", items: ["TypeScript", "JavaScript", "Python", "SQL", "HTML/CSS"] },
  {
    category: "Frontend",
    items: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Vanilla JS (single-file SPA, no framework)",
      "Server-Sent Events (real-time verification progress)",
      "CSS Design Tokens",
    ],
  },
  {
    category: "Backend",
    items: [
      "Node.js",
      "Express",
      "FastAPI",
      "Uvicorn",
      "Pydantic",
      "SQLite",
      "REST APIs",
      "Streaming Responses (SSE)",
      "Cookie Session Auth (HMAC-signed)",
    ],
  },
  {
    category: "AI / ML / Data",
    items: [
      "PyTorch",
      "LangChain",
      "Google Gemini",
      "Groq",
      "Ollama",
      "NLP",
      "Prompt Engineering",
      "Structured Output Extraction",
      "LLM-as-a-Judge",
      "Text-to-SQL",
      "Vision OCR Fallback",
      "Hunspell (Indonesian spell/grammar)",
      "Token & Cost Optimization",
      "Data Mining",
      "Graph & Network Analysis",
    ],
  },
  {
    category: "Quality Engineering",
    items: [
      "Input Space Partitioning",
      "Control-Flow Analysis",
      "Mutation Testing (Stryker)",
      "Load & Stress Testing (k6)",
      "pytest (30+ test modules)",
      "Custom LLM Accuracy Eval Harness (2-layer)",
      "Golden/Labelled Test Cases (YAML)",
      "Regression Gating in CI",
      "Integration & Endpoint Testing",
    ],
  },
  { category: "Interests", items: ["Artificial Intelligence", "Cyber Security"] },
  { category: "Tooling", items: ["Git", "GitHub Actions", "GitLab CI", "Docker", "Render"] },
];

export type Project = {
  title: string;
  summary: string;
  description: string;
  tags: string[];
  links?: { label: string; url: string }[];
  featured?: boolean;
  /* A prize the project won. The card wears a medal on its corner and names
     the prize above the title. */
  award?: { title: string; event: string };
  /* Only the featured card renders this. Give it a transparent PNG or SVG:
     it sits directly on the card, with no plate behind it. */
  image?: { src: StaticImageData; alt: string };
  /* The app's own icon, shown at small size beside the title. Unlike image it
     does not widen the card. */
  logo?: { src: StaticImageData; alt: string };
  /* Cards of one kind share a height sized for the longest copy. A card with
     much shorter copy can take a fraction of it (desktop only), so its tags
     sit closer under the description. */
  cardHeightScale?: number;
};

export const projects: Project[] = [
  {
    title: "Hi-Fi: Fasilkom UI Information Platform",
    summary:
      "Campus information platform with semantic search, an AI chatbot, and a content management system.",
    description:
      "Campus information platform featuring semantic search, an AI chatbot (PacilBot), and a content management system. Built with Next.js and TypeScript. Contributed to frontend testing, k6 load and stress testing that resolved a caching performance issue, and a GitLab-to-Discord notification bot built with Node.js and Express, deployed on Railway.",
    tags: ["Next.js", "TypeScript", "Testing"],
    links: [],
    featured: true,
    image: {
      src: hifiRobot,
      alt: "PacilBot, the Hi-Fi platform's chatbot mascot",
    },
  },
  {
    title: "Talk-Active: Rehearsal Workspace",
    summary:
      "A rehearsal workspace that grades practice pitches and interviews against the real evaluator rubric.",
    description:
      "A rehearsal workspace for students preparing a pitch, interview, or thesis defense. It grades each attempt against the real rubric, then asks a judge question aimed at the weakest claim.",
    award: { title: "Best Presentation", event: "RISTEK Hackathon 2026" },
    tags: ["Next.js", "TypeScript", "LLM", "Postgres"],
    links: [
      { label: "Live site", url: "https://talk-active-id.vercel.app" },
      { label: "GitHub", url: "https://github.com/dafandikri/talk-active" },
    ],
    image: {
      src: talkActiveMacaw,
      alt: "Kato, the Talk-Active macaw mascot, cheering with both wings raised",
    },
    cardHeightScale: 0.88,
  },
  {
    title: "Document Quality Assurance",
    summary:
      "A fact-checker that verifies every number in a statistical report against its source data.",
    description:
      "A FastAPI web app that checks every number in a PDF report against its source Excel tables or SQL database, tracing each verdict back to the cell it came from.",
    tags: ["FastAPI", "LangChain", "LLM", "Python"],
    links: [],
  },
  {
    title: "Multimodal Mining: Food Ingredient & Nutrition Prediction",
    summary: "A multimodal ML pipeline predicting food ingredients and nutrition.",
    description:
      "A four-phase pipeline combining a ResNet18 CNN, zero-shot transfer, web mining for weak labels, and Qwen2-VL for inference to predict food ingredients and nutritional content from images.",
    tags: ["Python", "PyTorch", "Computer Vision", "ML"],
    links: [],
  },
  {
    title: "JejakPasar: News-to-Stock Impact Explainer",
    summary:
      "Maps any news story to the IDX stocks it touches, with evidence of how the market actually reacted.",
    description:
      "Built for Sectors Hackathon 2026. Paste any news link or text and an LLM maps it to the IDX stocks it touches, then measures each stock's abnormal return against IHSG and its foreign flow using the Sectors API.",
    tags: ["Next.js", "TypeScript", "OpenAI", "Sectors API"],
    links: [
      { label: "Live site", url: "https://correlation-explainer-idx.vercel.app" },
      { label: "GitHub", url: "https://github.com/IvanJehuda/sector" },
    ],
    logo: { src: jejakPasarLogo, alt: "JejakPasar logo" },
  },
  {
    title: "Latih: AI Personal Trainer",
    summary:
      "A phone-browser fitness coach that counts reps and corrects form from the camera, on the device.",
    description:
      "Built for Datathon 2026. A fitness coach that runs in a phone browser, counting reps and correcting form from the camera with on-device pose tracking, even offline, and grounding nutrition advice in Indonesia's food composition table.",
    tags: ["TypeScript", "MediaPipe", "OpenAI", "PWA"],
    links: [
      { label: "Live site", url: "https://latih-sable.vercel.app" },
      { label: "GitHub", url: "https://github.com/kalahinFam/Latih" },
    ],
    logo: { src: latihLogo, alt: "Latih logo" },
  },
  {
    title: "Indodax Usability Evaluation",
    summary: "A UX and usability evaluation of the Indodax crypto exchange.",
    description:
      "Usability evaluation of the Indodax crypto exchange, including a Business Model Canvas and competitor analysis to identify product and experience gaps.",
    tags: ["UX Research", "E-Commerce"],
    links: [],
  },
];

export type ExperienceItem = {
  role: string;
  org: string;
  period: string;
  points: string[];
};

export const experience: ExperienceItem[] = [
  {
    role: "Quality Assurance Intern",
    org: "Bank Indonesia",
    period: "Jun 2026 - Dec 2026",
    points: [
      "Statistics Department, Quality Assurance & Statistics Dissemination Division.",
    ],
  },
  {
    role: "Teaching Assistant",
    org: "Fasilkom UI",
    period: "Jun 2025 - Present",
    points: [
      "Mentor students in Design and Analysis of Algorithms (DAA) and Linear Algebra through tutorials on complex problems.",
      "Manage academic evaluations, grade assignments, and collaborate with lecturers to design examination materials.",
    ],
  },
  {
    role: "Vice Person in Charge of Seminar",
    org: "COMPFEST 17",
    period: "Jan 2025 - Dec 2025",
    points: [
      "Oversaw planning, organization, and execution of seminars, ensuring successful delivery of all events.",
      "Coordinated with speakers, panelists, and stakeholders, and managed a seminar team and event logistics.",
    ],
  },
  {
    role: "Staff of Seminar",
    org: "COMPFEST 16",
    period: "Apr 2024 - Dec 2024",
    points: [
      "Primary liaison for speakers and stakeholders, aligning on participation requirements and logistics.",
    ],
  },
  {
    role: "Head Coordinator, IT Division",
    org: "SMAN 6 Jakarta Student Council",
    period: "Jan 2022 - Dec 2022",
    points: ["Oversaw and coordinated all IT Division activities within the student council."],
  },
];

export type EducationItem = {
  school: string;
  degree: string;
  period: string;
  notes?: string;
};

export const education: EducationItem[] = [
  {
    school: "Universitas Indonesia",
    degree: "Bachelor's Degree in Computer Science",
    period: "Jul 2023 - Present",
    notes: "Active in COMPFEST 17 as Vice Person in Charge of Seminar.",
  },
  {
    school: "SMA Negeri 6 Jakarta",
    degree: "High School",
    period: "Jul 2020 - Jun 2023",
    notes: "First-ranked eligible student for SNBP (national university admission by academic achievement).",
  },
];

export type Award = {
  title: string;
  year: string;
  description: string;
};

export const awards: Award[] = [
  {
    title: "Bank Indonesia Scholarship Awardee",
    year: "2025",
    description: "Selected for academic achievement and leadership potential.",
  },
];

export const navLinks = [
  { label: "Work", href: "#projects" },
  { label: "Journey", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;
