import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeroLeft from "@/components/sections/hero/HeroLeft";
import HeroCanvas from "@/components/canvas/HeroCanvas";
import SeasonSwitcher from "@/components/shared/SeasonSwitcher";
import { DEFAULT_SEASON } from "@/constants/seasons.js";

export default function Hero({ ready = false }) {
  const root = useRef(null);
  const [season, setSeason] = useState(DEFAULT_SEASON);

  // Right side enters after the left side has started (same feel as the sample:
  // y: 50 -> 0, power2.inOut), and only once the intro loader is fully gone.
  useGSAP(
    () => {
      if (!ready) {
        gsap.set(".hero-right", { autoAlpha: 0 });
        return;
      }
      gsap.fromTo(
        ".hero-right",
        { autoAlpha: 0, y: 50, scale: 0.96 },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1.4,
          delay: 0.5,
          ease: "power2.inOut",
        },
      );
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-screen items-center"
    >
      {/* 90% wide on mobile (5% breathing room each side), 80% on desktop */}
      <div className="mx-auto grid w-[90%] grid-cols-1 items-center gap-10 pb-16 pt-28 lg:w-[80%] lg:grid-cols-[4fr_6fr] lg:gap-6 lg:pt-24">
        {/* LEFT: text, on top on mobile */}
        <HeroLeft ready={ready} />

        {/* RIGHT: 3D room, below the text on mobile */}
        <div className="hero-right relative h-[60vh] min-h-90 w-full lg:h-[75vh]">
          <HeroCanvas season={season} />
          <SeasonSwitcher
            season={season}
            onChange={setSeason}
            className="absolute bottom-2 left-1/2 -translate-x-1/2"
          />
        </div>
      </div>
    </section>
  );
}
