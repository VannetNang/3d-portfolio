import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { WORK_EXPERIENCES } from "@/constants/experience.js";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function ExperienceItem({ exp }) {
  const { t } = useTranslation();
  const { key, logo, previewImage, company, mapUrl, accent, tech } = exp;

  const role = t(`experience.items.${key}.role`);
  const period = t(`experience.items.${key}.period`);
  const summary = t(`experience.items.${key}.summary`);
  const rawResponsibilities = t(`experience.items.${key}.responsibilities`, {
    returnObjects: true,
  });
  const responsibilities = Array.isArray(rawResponsibilities)
    ? rawResponsibilities
    : [];

  return (
    <article
      className="exp-row relative grid grid-cols-[5rem_1fr] gap-5 sm:grid-cols-[6rem_1fr] sm:gap-8 lg:gap-10"
      style={{ "--accent": accent }}
    >
      {/* Left column: bigger circular logo sitting on the vertical timeline rail */}
      <div className="relative flex justify-center -mt-3 sm:-mt-4">
        {mapUrl ? (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${company} on Google Maps`}
            className="exp-logo relative z-10 flex size-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-ink/15 bg-white p-2 shadow-sm transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun sm:size-28"
            style={{
              boxShadow: "0 0 0 6px var(--color-paper, #f7f5f0)",
            }}
          >
            <img
              src={logo}
              alt={`${company} logo`}
              className="size-full rounded-full object-contain"
              loading="lazy"
            />
          </a>
        ) : (
          <div
            className="exp-logo relative z-10 flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/15 bg-white p-2 shadow-sm sm:size-28"
            style={{
              boxShadow: "0 0 0 6px var(--color-paper, #f7f5f0)",
            }}
          >
            <img
              src={logo}
              alt={`${company} logo`}
              className="size-full rounded-full object-contain"
              loading="lazy"
            />
          </div>
        )}
      </div>

      {/* Right side: balanced 2-column grid (Text LEFT, Company/Work Image RIGHT) */}
      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_0.9fr] lg:gap-12">
        {/* Text Details (no card border or background wrapper) */}
        <div className="exp-content flex min-w-0 flex-col gap-4 pt-1">
          <header className="flex flex-col gap-2">
            {/* Role title sits cleanly at the top, aligned with the logo */}
            <h3 className="text-2xl font-semibold leading-tight sm:text-3xl">
              <span style={{ color: accent }}>{role}</span>
            </h3>

            {/* Company name & timeline date on one row with space between */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-lg font-semibold text-ink sm:text-xl">
                {company}
              </span>
              <span
                className="rounded-full px-3 py-1 font-mono text-xs font-medium sm:text-sm"
                style={{
                  backgroundColor:
                    "color-mix(in srgb, var(--accent) 12%, transparent)",
                  color: accent,
                }}
              >
                {period}
              </span>
            </div>
          </header>

          <p className="text-sm leading-relaxed text-ink/75 sm:text-base">
            {summary}
          </p>

          <div className="pt-1">
            <p className="mb-2.5 font-mono text-xs text-ink/50">
              {t("experience.responsibilities_label")}
            </p>
            <ul className="grid gap-2.5">
              {responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm text-ink/80 sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.6em] size-1.5 shrink-0 rounded-xs"
                    style={{ backgroundColor: accent }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="flex flex-wrap gap-2 pt-3">
            {tech.map((name) => (
              <li
                key={name}
                className="rounded-full border border-ink/15 bg-paper/70 px-3 py-1 font-mono text-xs text-ink/75"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* Company / Work Preview Image */}
        {mapUrl ? (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${company} on Google Maps`}
            className="exp-image relative block cursor-pointer overflow-hidden rounded-2xl border border-ink/10 bg-white/60 shadow-sm transition-transform duration-200 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun lg:sticky lg:top-28"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-10"
              style={{ backgroundColor: accent }}
            />
            <div className="relative aspect-4/3 w-full overflow-hidden">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={`${company} work preview`}
                  className="size-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex size-full items-center justify-center p-8">
                  <img
                    src={logo}
                    alt={company}
                    className="max-h-24 w-auto object-contain opacity-80"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-ink/10 bg-paper/60 px-4 py-2.5 font-mono text-xs text-ink/65">
              <span>{company}</span>
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </div>
          </a>
        ) : (
          <div className="exp-image relative overflow-hidden rounded-2xl border border-ink/10 bg-white/60 shadow-sm lg:sticky lg:top-28">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-10"
              style={{ backgroundColor: accent }}
            />
            <div className="relative aspect-4/3 w-full overflow-hidden">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={`${company} work preview`}
                  className="size-full object-cover transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="flex size-full items-center justify-center p-8">
                  <img
                    src={logo}
                    alt={company}
                    className="max-h-24 w-auto object-contain opacity-80"
                  />
                </div>
              )}
            </div>
            <div className="flex items-center justify-between border-t border-ink/10 bg-paper/60 px-4 py-2.5 font-mono text-xs text-ink/65">
              <span>{company}</span>
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: accent }}
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function ExperienceSection({ ready = true }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);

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
          if (reduce) return;

          const off = wide ? 50 : 0;
          const toggleActions = "play reverse play reverse";

          // Section heading reveal
          gsap.from(q(".exp-head > *"), {
            autoAlpha: 0,
            y: 40,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: q(".exp-head")[0],
              start: "top 85%",
              end: "bottom 15%",
              toggleActions,
              invalidateOnRefresh: true,
            },
          });

          // Scrubbed vertical timeline rail draws down smoothly as you scroll
          gsap.fromTo(
            q(".exp-line-fill"),
            { scaleY: 0, transformOrigin: "top center" },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: q(".exp-timeline")[0],
                start: "top 75%",
                end: "bottom 75%",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );

          // One-by-one fade & slide animation matching ProjectSection.jsx
          q(".exp-row").forEach((row) => {
            const r = gsap.utils.selector(row);

            gsap
              .timeline({
                defaults: { ease: "power3.out" },
                scrollTrigger: {
                  trigger: row,
                  start: "top 80%",
                  end: "bottom 20%",
                  toggleActions,
                  invalidateOnRefresh: true,
                },
              })
              .from(r(".exp-logo"), {
                autoAlpha: 0,
                scale: 0.6,
                duration: 0.6,
              })
              .from(
                r(".exp-content"),
                {
                  autoAlpha: 0,
                  x: -off,
                  y: 30,
                  duration: 0.85,
                },
                0.08,
              )
              .from(
                r(".exp-image"),
                {
                  autoAlpha: 0,
                  x: off,
                  y: 40,
                  scale: 0.95,
                  duration: 0.95,
                },
                0.15,
              );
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
      id="experience"
      ref={root}
      className="relative overflow-x-clip py-24 md:py-32"
    >
      <div className="mx-auto w-[90%] lg:w-[80%]">
        <header className="exp-head mb-16 flex flex-col gap-4 md:mb-24">
          <p className="flex items-center gap-3 font-mono text-sm text-ink/60">
            <span className="text-sun">03</span>
            <span aria-hidden="true" className="h-px w-10 bg-sun" />
            {t("experience.label")}
          </p>
          <h2 className="text-4xl font-semibold sm:text-5xl lg:text-6xl">
            {t("experience.title")}
          </h2>
          <p className="max-w-xl text-base text-ink/70 lg:text-lg">
            {t("experience.intro")}
          </p>
        </header>

        <div className="exp-timeline relative">
          {/* Static subtle track behind the logos */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-10 top-2 w-0.5 -translate-x-1/2 bg-ink/10 sm:left-12"
          />
          {/* Animated gradient fill drawn smoothly on scroll */}
          <div
            aria-hidden="true"
            className="exp-line-fill absolute bottom-4 left-10 top-2 w-0.5 -translate-x-1/2 sm:left-12"
            style={{
              background:
                "linear-gradient(to bottom, var(--color-sun), var(--color-ruri))",
            }}
          />

          <div className="flex flex-col gap-32 md:gap-44">
            {WORK_EXPERIENCES.map((exp) => (
              <ExperienceItem key={exp.key} exp={exp} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
