import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/shared/Icon";
import { FOCUS_ITEMS, TECH_STACK } from "@/constants/hero.js";

/* ---------- Framer Motion variants ----------
   Both buttons: lift + a fill sweep. No rotation (cleaner). */
const spring = { type: "spring", stiffness: 400, damping: 17 };
const sweep = { duration: 0.4, ease: [0.76, 0, 0.24, 1] };

const lift = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.04, y: -2 },
  tap: { scale: 0.96, y: 0 },
};
const fillUp = { rest: { y: "101%" }, hover: { y: "0%" } };
const nudge = { rest: { x: 0, y: 0 }, hover: { x: 3, y: -3 } }; // arrow flies up-right
const pop = { rest: { scale: 1 }, hover: { scale: 1.15 } }; // mail icon swells
// matches --color-ink and --color-paper
const ink = { rest: { color: "#14171c" }, hover: { color: "#ffffff" } };

// One slider row = the heading's line-height in the current language
const ROW = "calc(var(--lh-heading) * 1em)";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun";

// The four palette colours, one per focus word (same order as FOCUS_ITEMS:
// ideas, concepts, designs, code) = shu vermilion, ruri blue, tokiwa green, yamabuki gold
const COLORS = [
  "var(--color-sun)",
  "var(--color-ruri)",
  "var(--color-tokiwa)",
  "var(--color-yamabuki)",
];

/* ---------- Type scale ----------
   Fixed steps per breakpoint (no clamp/vw, no negative tracking), so en / km / ja
   all get the same font-size. Breakpoints follow the layout:
     base / sm   phones: stacked, text has the full width
     md          tablets: two columns, text column is narrow  -> steps DOWN
     lg, xl, 2xl desktop: text column grows again             -> steps up */
const T = {
  greeting: "text-lg sm:text-xl md:text-base lg:text-lg xl:text-xl text-ink/70",
  name: "text-5xl sm:text-6xl md:text-4xl lg:text-5xl xl:text-6xl font-semibold leading-[var(--lh-heading)]",
  role: "text-sm sm:text-base md:text-sm lg:text-base font-mono text-ink/70",
  headline:
    "text-3xl sm:text-4xl md:text-2xl lg:text-[1.75rem] xl:text-4xl 2xl:text-[2.75rem] font-medium",
};

export default function HeroLeft({ ready = false }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);
  const cycleRef = useRef(null);
  const wrapperRef = useRef(null);

  const labels = FOCUS_ITEMS.map((i) =>
    t(`hero.focus.${i.key}`, { defaultValue: i.text }),
  );
  const n = FOCUS_ITEMS.length;
  // Doubled list = seamless loop.
  const loop = [...FOCUS_ITEMS, ...FOCUS_ITEMS];
  const prefix = t("hero.shaping"); // "Shaping" (empty in Japanese)
  const suffix = t("hero.shapingEnd"); // "" in en/km, "を" in ja

  /* ---------- Entrance (and again on every language change) ----------
     Three groups, loaded top to bottom:
       1. .hl-top    greeting, name, role
       2. .hl-mid    the three headline lines
       3. .hl-bottom buttons + tech row */
  useGSAP(
    () => {
      if (!ready) {
        gsap.set(".hl-item", { autoAlpha: 0 });
        return;
      }
      const from = { autoAlpha: 0, y: 50 };
      const to = { autoAlpha: 1, y: 0, duration: 1, ease: "power2.inOut" };

      gsap
        .timeline()
        .fromTo(".hl-top", from, { ...to, stagger: 0.2 })
        .fromTo(".hl-mid", from, { ...to, stagger: 0.2 }, "-=0.5")
        .fromTo(".hl-bottom", from, { ...to, stagger: 0.2 }, "-=0.5");
    },
    { scope: root, dependencies: [ready, lang], revertOnUpdate: true },
  );

  /* ---------- Word slider + hand-drawn underline ---------- */
  useGSAP(
    () => {
      if (!ready) return;
      const el = wrapperRef.current;
      const ul = gsap.utils.toArray(".ul-path");
      const step = 100 / (n * 2); // one row, as a % of the column's height

      gsap.set(el, { yPercent: 0 });
      gsap.set(ul, { strokeDashoffset: 1 });
      // first word's underline
      gsap.to(ul[0], {
        strokeDashoffset: 0,
        duration: 0.5,
        delay: 1,
        ease: "power2.out",
      });

      const tl = gsap.timeline({ repeat: -1, delay: 1.2 });
      for (let i = 1; i <= n; i++) {
        tl.to(
          el,
          { yPercent: -step * i, duration: 0.6, ease: "power3.inOut" },
          "+=1.2", // hold each word
        ).to(
          ul[i],
          { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" },
          "-=0.15",
        );
      }
      // Jump back to the top: the doubled list looks identical
      tl.set(el, { yPercent: 0 })
        .set(ul, { strokeDashoffset: 1 })
        .set(ul[0], { strokeDashoffset: 0 });
    },
    { scope: cycleRef, dependencies: [ready, lang], revertOnUpdate: true },
  );

  return (
    <div
      ref={root}
      className="flex min-w-0 flex-col items-start gap-7 sm:gap-9"
    >
      {/* ---------- 1. Greeting / name / role ---------- */}
      <div className="flex w-full flex-col gap-3">
        <p className={`hl-item hl-top ${T.greeting}`}>{t("hero.greeting")}</p>

        <h1 className={`hl-item hl-top ${T.name}`}>{t("hero.name")}</h1>

        <p className={`hl-item hl-top flex items-center gap-3 ${T.role}`}>
          <span aria-hidden="true" className="h-px w-10 shrink-0 bg-sun" />
          {t("hero.role")}
        </p>
      </div>

      {/* ---------- 2. Headline: darker lines + one loud word ---------- */}
      <h2 className={`flex flex-col gap-1 text-ink/75 ${T.headline}`}>
        <span className="hl-item hl-mid flex flex-wrap items-center gap-x-4">
          {prefix && <span>{prefix}</span>}

          {/* One-row mask */}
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
                  className="flex items-center gap-[0.3em] whitespace-nowrap font-bold text-ink"
                  style={{ height: ROW }}
                >
                  {/* coloured disc (one palette colour per word), paper-coloured icon */}
                  <span
                    className="grid size-[0.95em] shrink-0 place-items-center rounded-full text-paper"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  >
                    <FocusIcon size="0.55em" strokeWidth={2} />
                  </span>

                  <span className="relative">
                    {labels[idx % n]}
                    {suffix}
                    {/* hand-drawn underline, same colour as the disc */}
                    <svg
                      viewBox="0 0 100 12"
                      preserveAspectRatio="none"
                      fill="none"
                      className="pointer-events-none absolute bottom-0 left-0 h-[0.26em] w-full overflow-visible"
                    >
                      <path
                        className="ul-path"
                        d="M2 8 C 18 2, 34 11, 50 6 S 82 3, 98 7"
                        pathLength="1"
                        strokeWidth="3.4"
                        strokeLinejoin="round"
                        style={{
                          stroke: COLORS[idx % COLORS.length],
                          strokeDasharray: 1,
                          strokeDashoffset: 1,
                        }}
                      />
                    </svg>
                  </span>
                </span>
              ))}
            </span>
          </span>
          <span className="sr-only">{labels.join(", ")}</span>
        </span>

        <span className="hl-item hl-mid block">{t("hero.line2")}</span>
        <span className="hl-item hl-mid block">{t("hero.line3")}</span>
      </h2>

      {/* ---------- 3. CTAs + tech row ---------- */}
      <div className="flex w-full flex-col gap-7">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          {/* Primary: solid pill with a soft shadow so it pops */}
          <div className="hl-item hl-bottom">
            <motion.a
              href="#projects"
              variants={lift}
              initial="rest"
              animate="rest"
              whileHover="hover"
              whileTap="tap"
              transition={spring}
              className={`relative inline-flex h-14 items-center md:h-12 lg:h-14 overflow-hidden rounded-full bg-ink px-7 text-base font-medium md:px-5 md:text-[15px] lg:px-7 lg:text-base text-paper shadow-[0_10px_30px_-10px_rgba(20,23,28,0.35)] ${focusRing}`}
            >
              <motion.span
                aria-hidden="true"
                variants={fillUp}
                transition={sweep}
                className="absolute inset-0 bg-sun"
              />
              <span className="relative z-10 flex items-center gap-3 whitespace-nowrap">
                {t("hero.cta_projects")}
                <motion.span
                  variants={nudge}
                  transition={spring}
                  className="grid size-7 place-items-center rounded-full bg-paper/15"
                >
                  <Icon name="arrowUpRight" size={16} />
                </motion.span>
              </span>
            </motion.a>
          </div>

          {/* Secondary: outline pill, same height. On hover the ink fills up
              from the bottom and the text flips to paper. */}
          <div className="hl-item hl-bottom">
            <motion.a
              href="#contact"
              variants={lift}
              initial="rest"
              animate="rest"
              whileHover="hover"
              whileTap="tap"
              transition={spring}
              className={`relative inline-flex h-14 items-center md:h-12 lg:h-14 overflow-hidden rounded-full border-2 border-ink bg-paper/60 px-7 text-base font-medium md:px-5 md:text-[15px] lg:px-7 lg:text-base text-ink backdrop-blur-sm ${focusRing}`}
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
                className="relative z-10 flex items-center gap-3 whitespace-nowrap"
              >
                {t("hero.cta_contact")}
                <motion.span
                  variants={pop}
                  transition={spring}
                  className="grid size-7 place-items-center rounded-full bg-current/10"
                >
                  <Icon name="mail" size={16} />
                </motion.span>
              </motion.span>
            </motion.a>
          </div>
        </div>

        {/* Tech row, closed off with a hairline so the block feels finished */}
        <ul
          aria-label={t("hero.techStack")}
          className="hl-item hl-bottom flex w-full max-w-md flex-wrap items-center gap-x-3 gap-y-1 border-t border-ink/10 pt-5 font-mono text-sm text-ink/65"
        >
          {TECH_STACK.map((tech, i) => (
            <li key={tech} className="flex items-center gap-3">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}
                />
              )}
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
