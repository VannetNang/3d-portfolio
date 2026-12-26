import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Move3d } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SkillModelCanvas from "@/components/canvas/SkillModelCanvas";
import SkillIcon from "@/components/shared/SkillIcon";
import { SKILL_CATEGORIES } from "@/constants/skills.js";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function SkillCard({ category }) {
  const { t } = useTranslation();
  const { id, title, accent, skills } = category;

  return (
    <article className="sk-card" style={{ "--accent": accent }}>
      <div className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[0.9fr_1.1fr] sm:gap-8">
        {/* Left: Interactive 3D procedural model */}
        <div className="flex w-full flex-col items-center">
          <div className="h-72 w-full cursor-grab active:cursor-grabbing sm:h-80 lg:h-85">
            <SkillModelCanvas category={id} />
          </div>
          <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-ink/45">
            <Move3d size={12} aria-hidden="true" />
            <span>{t("skills.drag_hint")}</span>
          </div>
        </div>

        {/* Right: Category heading + skill progress bars */}
        <div className="flex min-w-0 flex-col gap-4">
          <header className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: accent }}
            />
            <h3 className="text-xl font-semibold text-ink sm:text-2xl">
              {title}
            </h3>
          </header>

          <ul className="flex flex-col gap-3">
            {skills.map((skill) => (
              <li key={skill.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-sm font-medium text-ink/85">
                    <SkillIcon
                      name={skill.icon}
                      size={16}
                      className="shrink-0 text-ink/70"
                    />
                    <span className="truncate">{skill.name}</span>
                  </span>
                  <span className="font-mono text-xs text-ink/60 tabular-nums">
                    {skill.level}%
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="sk-bar h-full rounded-full"
                    data-level={skill.level / 100}
                    style={{
                      backgroundColor: accent,
                      transformOrigin: "left center",
                      transform: `scaleX(${skill.level / 100})`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export default function SkillsSection({ ready = true }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root.current);
      const mm = gsap.matchMedia();

      mm.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (ctx) => {
          const { reduce } = ctx.conditions;
          if (reduce) return;

          const toggleActions = "play reverse play reverse";

          gsap.from(q(".sk-head > *"), {
            autoAlpha: 0,
            y: 40,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: q(".sk-head")[0],
              start: "top 85%",
              end: "bottom 15%",
              toggleActions,
              invalidateOnRefresh: true,
            },
          });

          gsap.from(q(".sk-card"), {
            autoAlpha: 0,
            y: 36,
            scale: 0.97,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: q(".sk-grid")[0],
              start: "top 80%",
              end: "bottom 20%",
              toggleActions,
              invalidateOnRefresh: true,
            },
          });

          q(".sk-card").forEach((card) => {
            const bars = card.querySelectorAll(".sk-bar");
            bars.forEach((bar) => {
              const target = Number(bar.dataset.level) || 0;
              gsap.fromTo(
                bar,
                { scaleX: 0 },
                {
                  scaleX: target,
                  duration: 0.9,
                  ease: "power3.out",
                  scrollTrigger: {
                    trigger: card,
                    start: "top 82%",
                    end: "bottom 18%",
                    toggleActions,
                    invalidateOnRefresh: true,
                  },
                },
              );
            });
          });
        },
      );

      return () => mm.revert();
    },
    { scope: root, dependencies: [lang], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => ScrollTrigger.refresh(), 100);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => clearTimeout(timer);
  }, [ready, lang]);

  return (
    <section
      id="skills"
      ref={root}
      className="relative overflow-x-clip py-24 md:py-32"
    >
      <div className="mx-auto w-[90%] lg:w-[80%]">
        <header className="sk-head mb-12 flex flex-col gap-4 md:mb-16">
          <p className="flex items-center gap-3 font-mono text-sm text-ink/60">
            <span className="text-sun">01</span>
            <span aria-hidden="true" className="h-px w-10 bg-sun" />
            {t("skills.label")}
          </p>
          <h2 className="text-4xl font-semibold sm:text-5xl lg:text-6xl">
            {t("skills.title")}
          </h2>
          <p className="max-w-xl text-base text-ink/70 lg:text-lg">
            {t("skills.intro")}
          </p>
        </header>

        <div className="sk-grid grid grid-cols-1 gap-x-12 gap-y-16 xl:grid-cols-2 xl:gap-x-16 xl:gap-y-20">
          {SKILL_CATEGORIES.map((category) => (
            <SkillCard key={category.id} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
