import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/shared/Icon";
import LaptopMockup from "./LaptopMockup";
import { PROJECTS } from "@/constants/projects.js";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* ---------- Framer Motion (same language as the hero buttons) ---------- */
const spring = { type: "spring", stiffness: 400, damping: 17 };
const sweep = { duration: 0.4, ease: [0.76, 0, 0.24, 1] };
const lift = {
  rest: { scale: 1, y: 0 },
  hover: { scale: 1.04, y: -2 },
  tap: { scale: 0.96, y: 0 },
};
const fillUp = { rest: { y: "101%" }, hover: { y: "0%" } };
const nudge = { rest: { x: 0, y: 0 }, hover: { x: 3, y: -3 } };
// matches --color-ink and --color-paper
const inkText = { rest: { color: "#14171c" }, hover: { color: "#ffffff" } };

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sun";

const pad = (n) => String(n).padStart(2, "0");

/* ---------- "View Source" button ---------- */
function SourceButton({ href, label }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      variants={lift}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      transition={spring}
      className={`relative inline-flex h-12 items-center overflow-hidden rounded-full border-2 border-ink bg-paper/60 px-6 text-[15px] font-medium text-ink backdrop-blur-sm ${focusRing}`}
    >
      <motion.span
        aria-hidden="true"
        variants={fillUp}
        transition={sweep}
        className="absolute inset-0 bg-ink"
      />
      <motion.span
        variants={inkText}
        transition={{ duration: 0.25 }}
        className="relative z-10 flex items-center gap-2.5 whitespace-nowrap"
      >
        <Icon name="github" size={18} />
        {label}
        <motion.span
          variants={nudge}
          transition={spring}
          className="grid size-6 place-items-center rounded-full bg-current/10"
        >
          <Icon name="arrowUpRight" size={14} />
        </motion.span>
      </motion.span>
    </motion.a>
  );
}

/* ---------- One project row ---------- */
function ProjectRow({ project, index, total }) {
  const { t } = useTranslation();
  const { key, title, tech, github, image, accent } = project;

  // Rows 1 and 3 (index 0, 2): info LEFT, laptop RIGHT.  Row 2: reversed.
  const infoLeft = index % 2 === 0;

  const kind = t(`projects.items.${key}.kind`);
  const description = t(`projects.items.${key}.description`);
  const rawFeatures = t(`projects.items.${key}.features`, {
    returnObjects: true,
  });
  const features = Array.isArray(rawFeatures) ? rawFeatures : project.features;

  return (
    <article
      className="pj-row grid items-center gap-10 md:grid-cols-2 md:gap-10 lg:gap-16"
      data-info={infoLeft ? "left" : "right"}
      style={{ "--accent": accent }}
    >
      {/* ---------- Info ---------- */}
      <div
        className={`flex min-w-0 flex-col items-start gap-5 ${
          infoLeft ? "" : "md:order-2"
        }`}
      >
        <p className="pj-item flex flex-wrap items-center gap-3 font-mono text-sm text-ink/60">
          <span style={{ color: accent }}>
            {pad(index + 1)} / {pad(total)}
          </span>
          <span
            aria-hidden="true"
            className="h-px w-8 shrink-0"
            style={{ backgroundColor: accent }}
          />
          {kind}
        </p>

        <h3 className="pj-item text-3xl font-semibold sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl">
          {title}
        </h3>

        <p className="pj-item max-w-prose text-base text-ink/70 lg:text-lg">
          {description}
        </p>

        <div className="pj-item w-full">
          <p className="mb-3 font-mono text-xs text-ink/50">
            {t("projects.features")}
          </p>
          <ul className="grid gap-2">
            {features.map((f) => (
              <li
                key={f}
                className="flex gap-3 text-sm text-ink/80 sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.6em] size-1.5 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: accent }}
                />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="pj-item w-full">
          <p className="mb-3 font-mono text-xs text-ink/50">
            {t("projects.stack")}
          </p>
          <ul className="flex flex-wrap gap-2">
            {tech.map((name) => (
              <li
                key={name}
                className="rounded-full border border-ink/15 bg-paper/60 px-3 py-1 font-mono text-xs text-ink/75"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* GSAP animates this wrapper; Framer animates the button inside */}
        <div className="pj-item pt-2">
          <SourceButton
            href={github}
            label={t("projects.view_source")}
          />
        </div>
      </div>

      {/* ---------- Laptop ---------- */}
      <div
        className={`pj-mock relative min-w-0 ${infoLeft ? "" : "md:order-1"}`}
      >
        {/* tinted panel behind the laptop, in the project's colour */}
        <div
          aria-hidden="true"
          className="absolute -inset-x-[3%] -inset-y-[8%] rounded-[2rem]"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--accent) 9%, transparent)",
          }}
        />
        <div className="relative px-[3%] py-[6%]">
          <LaptopMockup
            src={image}
            alt={`${title} preview`}
            label={title}
            accent={accent}
          />
        </div>
      </div>
    </article>
  );
}

/* ---------- Section ---------- */
export default function ProjectsSection({ ready = true }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);

  /* ---------- Scroll-driven animation ----------
     Each row has its own ScrollTrigger:
       - scrolling INTO view  -> "play":    text slides in from its side, the laptop
                                            arrives from the opposite side and its lid opens
       - scrolling PAST it    -> "reverse": it plays backwards (lid closes, text leaves)
       - scrolling back up    -> "play" again, and so on.
     toggleActions order is: onEnter  onLeave  onEnterBack  onLeaveBack.
     Re-created on language change, so the section re-animates like the rest of the site. */
  useGSAP(
    () => {
      const q = gsap.utils.selector(root.current);
      const mm = gsap.matchMedia();

      mm.add(
        {
          wide: "(min-width: 768px)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { wide, reduce } = ctx.conditions;
          if (reduce) return; // leave everything visible and still

          const off = wide ? 70 : 0; // sideways travel (none on phones: no horizontal overflow)
          const toggleActions = "play reverse play reverse";

          // Section heading
          gsap.from(q(".pj-head > *"), {
            autoAlpha: 0,
            y: 40,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: q(".pj-head")[0],
              start: "top 85%",
              end: "bottom 15%",
              toggleActions,
            },
          });

          // Project rows
          q(".pj-row").forEach((row) => {
            const r = gsap.utils.selector(row);
            // direction the INFO comes from: left side -> from the left
            const dir = row.dataset.info === "left" ? -1 : 1;

            // The lid hinges at its bottom edge, in 3D
            gsap.set(r(".lm-lid"), {
              transformPerspective: 1400,
              transformOrigin: "50% 100%",
            });

            gsap
              .timeline({
                defaults: { ease: "power3.out" },
                scrollTrigger: {
                  trigger: row,
                  start: "top 80%",
                  end: "bottom 20%",
                  toggleActions,
                },
              })
              .from(r(".pj-item"), {
                autoAlpha: 0,
                x: dir * off,
                y: 30,
                duration: 0.9,
                stagger: 0.1,
              })
              .from(
                r(".pj-mock"),
                {
                  autoAlpha: 0,
                  x: -dir * off,
                  y: 50,
                  scale: 0.95,
                  duration: 1.1,
                },
                0.1,
              )
              .from(r(".lm-lid"), { rotateX: -82, duration: 1.1 }, 0.35)
              .from(r(".lm-screen"), { autoAlpha: 0, duration: 0.6 }, 0.9);
          });
        },
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  // Positions depend on layout: re-measure once the intro is over and fonts have loaded
  useEffect(() => {
    if (!ready) return;
    ScrollTrigger.refresh();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, [ready, lang]);

  return (
    <section
      id="projects"
      ref={root}
      className="relative overflow-x-clip py-24 md:py-32"
    >
      {/* 90% wide on mobile, 80% from `lg`: same as the hero */}
      <div className="mx-auto w-[90%] lg:w-[80%]">
        <header className="pj-head mb-16 flex flex-col gap-4 md:mb-24">
          <p className="flex items-center gap-3 font-mono text-sm text-ink/60">
            <span className="text-sun">02</span>
            <span aria-hidden="true" className="h-px w-10 bg-sun" />
            {t("projects.label")}
          </p>
          <h2 className="text-4xl font-semibold sm:text-5xl lg:text-6xl">
            {t("projects.title")}
          </h2>
          <p className="max-w-xl text-base text-ink/70 lg:text-lg">
            {t("projects.intro")}
          </p>
        </header>

        <div className="flex flex-col gap-24 md:gap-36">
          {PROJECTS.map((project, i) => (
            <ProjectRow
              key={project.key}
              project={project}
              index={i}
              total={PROJECTS.length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
