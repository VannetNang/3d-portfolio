import { useEffect, useState } from "react";
import IntroLoader from "@/components/sections/IntroLoader";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Hero from "@/components/sections/hero/Hero";
import Stats from "@/components/sections/Stats";
import SkillsSection from "./components/sections/skills/SkillsSection";
import ProjectsSection from "./components/sections/project/ProjectSection";
import ExperienceSection from "./components/sections/experience/ExperienceSection";
import ContactSection from "./components/sections/contact/ContactSection";

export default function App() {
  const [heroReady, setHeroReady] = useState(false); // loader starts revealing
  const [introDone, setIntroDone] = useState(false); // loader finished, unmount it

  // Lock scroll while the intro plays; release when finished
  useEffect(() => {
    document.body.style.overflow = introDone ? "" : "hidden";
    if (!introDone) window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = "";
    };
  }, [introDone]);

  return (
    <>
      {!introDone && (
        <IntroLoader
          onReveal={() => setHeroReady(true)}
          onComplete={() => setIntroDone(true)}
        />
      )}

      <Navbar ready={heroReady} />

      <main>
        {/* Hero Section */}
        <Hero ready={heroReady} />

        <Stats />

        <SkillsSection ready={heroReady} />

        <ProjectsSection />

        <ExperienceSection />

        <ContactSection />
      </main>

      <Footer />
    </>
  );
}
