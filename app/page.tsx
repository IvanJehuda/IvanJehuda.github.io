import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { CompanionHouse } from "@/components/companion-house";
import { Projects } from "@/components/projects";
import { Skills } from "@/components/skills";
import { Journey } from "@/components/journey";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <Journey />
        <Skills />
        <Contact />
      </main>
      <Footer />
      <CompanionHouse />
    </>
  );
}
