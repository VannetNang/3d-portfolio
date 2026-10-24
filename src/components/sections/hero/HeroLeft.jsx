import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/shared/Icon";
import { FOCUS_ITEMS } from "@/constants/hero.js";

/* ---------- Framer Motion variants (hover / tap only) ---------- */
const spring = { type: "spring", stiffness: 400, damping: 17 };
const sweep = { duration: 0.4, ease: [0.76, 0, 0.24, 1] };

const liftRight = {
  rest: { scale: 1, y: 0, rotate: 0 },
  hover: { scale: 1.04, y: -2, rotate: -10 },
  tap: { scale: 0.96, y: 0, rotate: 0 },
};
const liftLeft = {
  rest: { scale: 1, y: 0, rotate: 0 },
  hover: { scale: 1.04, y: -2, rotate: 10 },
  tap: { scale: 0.96, y: 0, rotate: 0 },
};

const fillUp = { rest: { y: "101%" }, hover: { y: "0%" } };
const nudge = { rest: { x: 0, y: 0 }, hover: { x: 3, y: -3 } };
const tilt = { rest: { rotate: 0 }, hover: { rotate: -12 } };
const ink = { rest: { color: "#1b2433" }, hover: { color: "#f4f5f2" } };

gsap.registerPlugin(CustomEase);

// Same easing as your CSS `wordSlider` animation:
// cubic-bezier(0.9, 0.01, 0.3, 0.99)
CustomEase.create("wordSlider", "0.9, 0.01, 0.3, 0.99");

// Your keyframe: 21s total, 8 rows, each row = 12.5% of the column.
// So every step takes 21 / 8 = 2.625s and the easing runs inside each step.
const SLIDER_TOTAL = 21;
const SLIDER_ROWS = 8;
const STEP_DURATION = SLIDER_TOTAL / SLIDER_ROWS;

const ROW = "calc(var(--lh-heading) * 1em)";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun";

// Every animated element, in DOM order (top to bottom)
const ITEMS = ".hl-top, .hl-desc, .hl-cta";

export default function HeroLeft({ ready = false }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);
  const cycleRef = useRef(null);
  const wrapperRef = useRef(null);
  const prevLang = useRef(lang); // to tell a language switch from first load
  const cycleTl = useRef(null);

  const labels = FOCUS_ITEMS.map((i) =>
    t(`hero.focus.${i.key}`, { defaultValue: i.text }),
  );
  const n = FOCUS_ITEMS.length;
  // Doubled list = seamless loop.
  const loop = [...FOCUS_ITEMS, ...FOCUS_ITEMS];
  const prefix = t("hero.shaping"); // "Shaping" (empty in Japanese)
  const suffix = t("hero.shapingEnd"); // "" in en/km, "を" in ja

  /* Same structure as the Navbar: hide on mount, play when `ready` flips
     true, replay when the language changes. */

  // 1) Phrase cycler: built paused, started when an entrance finishes.
  //    Rebuilt on every language change (the labels have changed).
  useGSAP(
    () => {
      if (!ready) return;
      const el = wrapperRef.current;
      const step = 100 / (n * 2);
      gsap.set(el, { yPercent: 0 });
      // Same stops as the CSS keyframes: 0%, -12.5%, -25%, -37.5% ...
      // The list is doubled, so after n steps the view is identical to the
      // start and we jump back to 0 without anyone noticing.
      const tl = gsap.timeline({ repeat: -1, paused: true });
      for (let i = 1; i <= n; i++) {
        tl.to(el, {
          yPercent: -step * i,
          duration: STEP_DURATION,
          ease: "wordSlider",
        });
      }
      tl.set(el, { yPercent: 0 });
      cycleTl.current = tl;
    },
    { scope: root, dependencies: [ready, lang], revertOnUpdate: true },
  );

  // 2) Hidden until the intro loader reveals the page (mount only).
  useGSAP(
    () => {
      gsap.set(ITEMS, { autoAlpha: 0, y: 20 });
    },
    { scope: root },
  );

  // 3) First entrance: top to bottom stagger, after the navbar.
  useGSAP(
    () => {
      if (!ready) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduce) {
        gsap.set(ITEMS, { autoAlpha: 1, y: 0 });
        return;
      }
      gsap.to(ITEMS, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.9,
        ease: "power3.out",
        onComplete: () => cycleTl.current?.play(),
      });
    },
    { scope: root, dependencies: [ready] },
  );

  // 4) Language switch: replay the stagger on the new text.
  useGSAP(
    () => {
      if (!ready || prevLang.current === lang) return;
      prevLang.current = lang;
      gsap.fromTo(
        ITEMS,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.06,
          delay: 0.15,
          ease: "power3.out",
          overwrite: "auto",
          onComplete: () => cycleTl.current?.play(),
        },
      );
    },
    { scope: root, dependencies: [lang, ready] },
  );

  return (
    <div
      ref={root}
      className="flex min-w-0 flex-col items-start gap-6 sm:gap-7"
    >
      {/* ---------- 1. Greeting / name / role ---------- */}
      <div className="flex flex-col gap-2">
        <p className="hl-top opacity-0 invisible text-base text-ink/60">
          {t("hero.greeting")}
        </p>
        <h1 className="hl-top opacity-0 invisible text-[clamp(2.5rem,6vw,4.75rem)] font-semibold">
          {t("hero.name")}
        </h1>
        <p className="hl-top opacity-0 invisible flex items-center gap-3 text-lg text-ink/70 sm:text-xl">
          <span aria-hidden="true" className="h-px w-8 shrink-0 bg-ink/40" />
          {t("hero.role")}
        </p>
      </div>

      {/* ---------- 2. Description ---------- */}
      <h2 className="flex flex-col gap-1 text-[clamp(2rem,3.2vw,3.25rem)]">
        <span className="hl-desc opacity-0 invisible flex flex-wrap items-center gap-4 text-3xl">
          {prefix && <span>{prefix}</span>}

          {/* One-row mask; all phrases stacked so height never shifts */}
          <span
            ref={cycleRef}
            className="block overflow-hidden"
            style={{ height: ROW }}
          >
            <span ref={wrapperRef} className="flex flex-col">
              {loop.map(({ icon: FocusIcon }, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className="flex items-center gap-[0.3em] whitespace-nowrap"
                  style={{ height: ROW }}
                >
                  <span className="grid size-[0.95em] shrink-0 place-items-center rounded-full bg-white/90 text-ink ring-1 ring-ink/10">
                    <FocusIcon size="0.55em" strokeWidth={2} />
                  </span>
                  <span>
                    {labels[idx % n]}
                    {suffix}
                  </span>
                </span>
              ))}
            </span>
          </span>
          <span className="sr-only">{labels.join(", ")}</span>
        </span>

        <span className="hl-desc opacity-0 invisible block text-3xl">
          {t("hero.line2")}
        </span>
        <span className="hl-desc opacity-0 invisible block text-3xl">
          {t("hero.line3")}
        </span>
      </h2>

      {/* ---------- 3. CTAs ----------
          GSAP animates the wrapper divs, Framer Motion animates the links
          inside, so the two libraries never fight over one transform. */}
      <div className="flex flex-wrap items-center gap-12">
        <div className="hl-cta opacity-0 invisible">
          <motion.a
            href="#projects"
            variants={liftRight}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap="tap"
            transition={spring}
            className={`relative inline-flex h-12 items-center overflow-hidden rounded-full bg-ink px-6 text-[15px] font-medium text-paper ${focusRing}`}
          >
            <motion.span
              aria-hidden="true"
              variants={fillUp}
              transition={sweep}
              className="absolute inset-0 bg-sun"
            />
            <span className="relative z-10 flex items-center gap-2.5 whitespace-nowrap">
              {t("hero.cta_projects")}
              <motion.span
                variants={nudge}
                transition={spring}
                className="grid size-6 place-items-center rounded-full bg-paper/15"
              >
                <Icon name="arrowUpRight" size={16} />
              </motion.span>
            </span>
          </motion.a>
        </div>

        <div className="hl-cta opacity-0 invisible">
          <motion.a
            href="#contact"
            variants={liftLeft}
            initial="rest"
            animate="rest"
            whileHover="hover"
            whileTap="tap"
            transition={spring}
            className={`relative inline-flex h-12 items-center overflow-hidden rounded-full border border-ink/20 bg-white/50 px-6 text-[15px] font-medium text-ink backdrop-blur-sm ${focusRing}`}
          >
            <motion.span
              aria-hidden="true"
              variants={fillUp}
              transition={sweep}
              className="absolute inset-0 bg-ink"
            />
            <motion.span
              variants={ink}
              transition={{ duration: 0.25 }}
              className="relative z-10 flex items-center gap-2.5 whitespace-nowrap"
            >
              <motion.span
                variants={tilt}
                transition={spring}
                className="grid place-items-center"
              >
                <Icon name="mail" size={18} />
              </motion.span>
              {t("hero.cta_contact")}
            </motion.span>
          </motion.a>
        </div>
      </div>
    </div>
  );
}
