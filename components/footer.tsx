import { profile } from "@/lib/data";

/* Under the grass line: dark earth, small type. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[#3b4a2c] text-[#eef0d8] dark:bg-[#13221f] dark:text-[#d9dcec]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm md:px-8">
        <p>
          © {year} {profile.name}.
        </p>
        <a href="#hero" className="rounded-md underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e17a66]">
          Back to the sky
        </a>
      </div>
    </footer>
  );
}
