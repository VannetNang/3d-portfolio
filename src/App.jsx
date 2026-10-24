import { useCallback, useEffect, useState } from "react";
import IntroLoader from "./components/IntroLoader";
import LanguageSwitcher from "./components/LanguageSwitcher";
import Hero from "./sections/Hero";

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  // Lock scroll while the intro plays; release when finished
  useEffect(() => {
    document.body.style.overflow = introDone ? "" : "hidden";
    if (!introDone) window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = "";
    };
  }, [introDone]);

  // Stable reference so IntroLoader's props don't churn
  const handleIntroComplete = useCallback(() => setIntroDone(true), []);

  return (
    <>
      {/* Unmounted after completion, so it leaves no DOM behind */}
      {!introDone && <IntroLoader onComplete={handleIntroComplete} />}

      <main>
        <LanguageSwitcher className="fixed right-6 top-6 z-50" />
        {/* Mounted under the loader so the 3D scene loads during the intro */}
        <Hero ready={introDone} />
      </main>
    </>
  );
}
