import { useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { STATS } from "@/constants/stats.js";

gsap.registerPlugin(ScrollTrigger);

// 1 -> "01", 100 -> "100"
const fmt = (n, pad) => String(Math.round(n)).padStart(pad, "0");

export default function Stats() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);
  const played = useRef(false); // has the scroll-in already happened?
  const prevLang = useRef(lang);

  /* ---------- Scroll-in: cards rise, icons pop, numbers count up ----------
     Plays once, when the section is 20% into the viewport. */
  useGSAP(
    () => {
      const nums = gsap.utils.toArray(".stat-num");
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // No motion: final state straight away
      if (reduce) {
        nums.forEach(
          (el, i) => (el.textContent = fmt(STATS[i].value, STATS[i].pad)),
        );
        gsap.set(".stat-card", { autoAlpha: 1 });
        played.current = true;
        return;
      }

      // Start state
      gsap.set(".stat-card", { autoAlpha: 0, y: 40 });
      gsap.set(".stat-icon", { scale: 0, rotate: -45 });
      nums.forEach((el, i) => (el.textContent = fmt(0, STATS[i].pad)));

      ScrollTrigger.create({
        trigger: root.current,
        start: "top 85%",
        once: true,
        onEnter: () => {
          played.current = true;
          const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

          tl.to(
            ".stat-card",
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.15 },
            0,
          ).to(
            ".stat-icon",
            {
              scale: 1,
              rotate: 0,
              duration: 0.6,
              stagger: 0.15,
              ease: "back.out(2.5)",
            },
            0.3,
          );

          // Count up to each target, one card after another
          nums.forEach((el, i) => {
            const { value, pad } = STATS[i];
            const counter = { v: 0 };
            tl.to(
              counter,
              {
                v: value,
                duration: 1.8,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = fmt(counter.v, pad);
                },
                onComplete: () => {
                  el.textContent = fmt(value, pad); // always land exactly
                },
              },
              0.2 + i * 0.15,
            );
          });
        },
      });
    },
    { scope: root },
  );

  /* ---------- Language switch: replay the texts (numbers stay) ---------- */
  useGSAP(
    () => {
      if (prevLang.current === lang) return;
      prevLang.current = lang;
      if (!played.current) return; // not scrolled to yet, nothing to replay
      gsap.fromTo(
        ".stat-label, .stat-sub",
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.06,
          delay: 0.15,
          ease: "power3.out",
          overwrite: "auto",
        },
      );
    },
    { scope: root, dependencies: [lang] },
  );

  return (
    <section id="stats" ref={root} className="relative py-12">
      <ul className="mx-auto grid w-[90%] grid-cols-1 gap-4 sm:grid-cols-3 2xl:w-[80%]">
        {STATS.map((s, i) => {
          const StatIcon = s.icon;

          return (
            /* outer <li> is animated by GSAP; the inner div owns the hover
               effects, so the two never fight over one transform */
            <li key={s.key} className="stat-card invisible opacity-0">
              <div className="group flex h-full flex-col gap-5 rounded-xl border border-ink/10 bg-white p-5 shadow-[0_1px_2px_rgba(20,23,28,0.04),0_14px_28px_-14px_rgba(20,23,28,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-ink/20 hover:shadow-[0_1px_2px_rgba(20,23,28,0.04),0_22px_36px_-16px_rgba(20,23,28,0.22)] sm:p-6">
                {/* number + icon */}
                <div className="flex items-start justify-between gap-3">
                  {/* animated number: hidden from screen readers; they get the
                      final value below */}
                  <p
                    aria-hidden="true"
                    className="flex items-baseline text-5xl font-semibold tabular-nums text-ink"
                  >
                    {s.prefix && (
                      <span className="mr-2 text-3xl text-ink/40">
                        {s.prefix.trim()}
                      </span>
                    )}
                    <span className="stat-num">{fmt(0, s.pad)}</span>
                    {s.suffix && (
                      <span className="ml-0.5 text-3xl text-sun">
                        {s.suffix}
                      </span>
                    )}
                  </p>
                  <span className="sr-only">
                    {s.prefix}
                    {fmt(s.value, s.pad)}
                    {s.suffix}
                  </span>

                  <span
                    aria-hidden="true"
                    className="stat-icon grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-colors duration-300 group-hover:bg-sun"
                  >
                    <StatIcon size={18} strokeWidth={1.75} />
                  </span>
                </div>

                {/* what it means */}
                <div>
                  <p className="stat-label text-base font-semibold text-ink">
                    {t(`stats.${s.key}.label`)}
                  </p>
                  <p className="stat-sub mt-1 text-sm text-ink/60">
                    {t(`stats.${s.key}.sub`)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
