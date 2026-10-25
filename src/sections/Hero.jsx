import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import HeroLeft from "@/components/sections/hero/HeroLeft";
import HeroCanvas from "@/components/canvas/HeroCanvas";
import SeasonSwitcher from "@/components/shared/SeasonSwitcher";
import { DEFAULT_SEASON } from "@/constants/seasons.js";

export default function Hero({ ready = false }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);
  const prevLang = useRef(lang);
  const [season, setSeason] = useState(DEFAULT_SEASON);

  // Right side enters after the left side has started, and only once the
  // intro loader is fully gone. The details (frame, caption, bottom bar,
  // vertical text) fade in last, like the finishing touches on a drawing.
  useGSAP(
    () => {
      if (!ready) {
        gsap.set(".hero-right", { autoAlpha: 0 });
        return;
      }
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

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

      gsap.to(".hero-detail", {
        autoAlpha: 1,
        duration: 0.8,
        delay: 1.9,
        stagger: 0.12,
        ease: "power2.out",
      });

      // Corner brackets draw in (scale from their own corner)
      gsap.fromTo(
        ".frame-corner",
        { scale: 0 },
        {
          scale: 1,
          duration: 0.6,
          delay: 1.7,
          stagger: 0.08,
          ease: "back.out(2)",
          transformOrigin: "var(--ox) var(--oy)",
        },
      );

      // Scroll cue: a line that draws down, then wipes out, forever
      if (!reduce) {
        gsap
          .timeline({ repeat: -1, repeatDelay: 0.3, delay: 2.4 })
          .fromTo(
            ".scroll-line",
            { scaleY: 0, transformOrigin: "50% 0%" },
            { scaleY: 1, duration: 0.9, ease: "power2.inOut" },
          )
          .set(".scroll-line", { transformOrigin: "50% 100%" })
          .to(".scroll-line", {
            scaleY: 0,
            duration: 0.9,
            ease: "power2.inOut",
          });
      }
    },
    { scope: root, dependencies: [ready] },
  );

  // Language changed: replay the translated captions with a stagger,
  // same idea as the navbar and the left side. (The 3D room does its own
  // "pop" inside HeroCanvas.)
  useGSAP(
    () => {
      if (!ready || prevLang.current === lang) return;
      prevLang.current = lang;
      gsap.fromTo(
        ".hero-lang",
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          delay: 0.15,
          ease: "power3.out",
          overwrite: "auto",
        },
      );
    },
    { scope: root, dependencies: [lang, ready] },
  );

  return (
    <section
      id="home"
      ref={root}
      className="relative flex min-h-screen items-center"
    >
      {/* Vertical Japanese label on the left edge (decorative) */}
      <p
        aria-hidden="true"
        className="hero-detail invisible absolute left-[3.5vw] top-1/2 hidden -translate-y-1/2 font-mono text-xs text-ink/40 opacity-0 [writing-mode:vertical-rl] 2xl:block"
      >
        ポートフォリオ — {new Date().getFullYear()}
      </p>

      {/* Content width: 90% up to desktop, 80% from `lg`.
          Layout:  < md (phones)   stacked: text on top, 3D room below
                   md (tablets)    two columns, 50 / 50
                   lg and up       two columns, 40 / 60
          `minmax(0, ...)` + `min-w-0` matter: a plain `4fr` column can never get
          narrower than its content, and the 3D canvas counts as content. */}
      <div className="mx-auto grid w-[90%] grid-cols-1 items-center gap-24 pb-24 pt-32 md:grid-cols-2 md:gap-6 2xl:w-[80%] 2xl:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:pt-0 lg:pt-28">
        {/* LEFT: text */}
        <HeroLeft ready={ready} />

        {/* RIGHT: 3D room */}
        <div className="hero-right relative h-[55vh] min-h-90 w-full min-w-0 md:h-[60vh] lg:h-[75vh]">
          <HeroCanvas season={season} />

          {/* Viewfinder frame: four corner brackets */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <span
              className="frame-corner hero-detail invisible absolute left-0 top-0 size-6 border-l-2 border-t-2 border-ink/40 opacity-0"
              style={{ "--ox": "0%", "--oy": "0%" }}
            />
            <span
              className="frame-corner hero-detail invisible absolute right-0 top-0 size-6 border-r-2 border-t-2 border-ink/40 opacity-0"
              style={{ "--ox": "100%", "--oy": "0%" }}
            />
            <span
              className="frame-corner hero-detail invisible absolute bottom-0 left-0 size-6 border-b-2 border-l-2 border-ink/40 opacity-0"
              style={{ "--ox": "0%", "--oy": "100%" }}
            />
            <span
              className="frame-corner hero-detail invisible absolute bottom-0 right-0 size-6 border-b-2 border-r-2 border-ink/40 opacity-0"
              style={{ "--ox": "100%", "--oy": "100%" }}
            />
          </div>

          {/* Figure caption, like a drawing sheet.
              Shown from xl up: on narrower canvases it would collide with the season switcher. */}
          <p className="hero-detail hero-lang invisible absolute bottom-3 left-4 font-mono text-xs text-ink/60 opacity-0 hidden xl:block">
            <span className="mr-2 text-sun">FIG. 01</span>
            {t("hero.fig")}
          </p>

          <SeasonSwitcher
            season={season}
            onChange={setSeason}
            className="absolute bottom-2 left-1/2 -translate-x-1/2"
          />
        </div>
      </div>

      {/* Bottom bar: scroll cue / location / year */}
      <div className="absolute inset-x-0 bottom-6">
        <div className="mx-auto flex w-[90%] items-end justify-between font-mono text-xs text-ink/60 lg:w-[80%]">
          <div className="hero-detail hero-lang invisible flex items-center gap-3 opacity-0">
            <span
              className="relative block h-10 w-px bg-ink/15"
              aria-hidden="true"
            >
              <span className="scroll-line absolute inset-0 bg-ink" />
            </span>
            {t("hero.scroll")}
          </div>

          <div className="hero-detail hero-lang invisible hidden items-center gap-2 opacity-0 sm:flex">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-sun" />
            {t("hero.location")}
          </div>

          <div className="hero-detail invisible opacity-0">
            © {new Date().getFullYear()}
          </div>
        </div>
      </div>
    </section>
  );
}
