import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "./Icon";
import LanguageSwitcher from "./LanguageSwitcher";
import { warmFonts } from "../../utils/i18n";

const LINKS = ["home", "skills", "projects", "experience", "contact"];

export default function Navbar({ ready = false }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;

  const root = useRef(null);
  const prevLang = useRef(lang);

  const [menu, setMenu] = useState(false);

  // Fetch the other languages' fonts quietly in the background
  useEffect(() => {
    warmFonts();
  }, []);

  // Re-run the stagger whenever the language actually changes
  useGSAP(
    () => {
      if (!ready || prevLang.current === lang) return;
      prevLang.current = lang;
      gsap.fromTo(
        ".nav-item",
        { autoAlpha: 0, y: -10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          delay: 0.15,
          ease: "power3.out",
          overwrite: "auto",
        },
      );
    },
    { scope: root, dependencies: [lang, ready] },
  );

  // Hidden until the intro loader reveals the page, then drop in + stagger
  useGSAP(
    () => {
      gsap.set(root.current, { autoAlpha: 0, y: -24 });
      gsap.set(".nav-item", { autoAlpha: 0, y: -10 });
    },
    { scope: root },
  );
  useGSAP(
    () => {
      if (!ready) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" }, delay: 0.9 })
        .to(root.current, { autoAlpha: 1, y: 0, duration: 0.8 })
        .to(
          ".nav-item",
          { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.07 },
          "-=0.4",
        );
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <header ref={root} className="fixed inset-x-0 top-4 z-50 px-4">
      <div className="relative mx-auto max-w-4xl">
        {/* ---------- Floating glass pill ---------- */}
        <div className="flex items-center justify-between rounded-full border border-ink/10 bg-paper/80 px-5 py-2.5 shadow-[0_8px_30px_rgba(20,23,28,0.08)] backdrop-blur-md sm:px-7">
          <a
            href="#home"
            className="nav-item whitespace-nowrap text-lg font-semibold text-sun"
          >
            {t("hero.name")}
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {LINKS.map((k) => (
              <a
                key={k}
                href={`#${k}`}
                className="nav-item whitespace-nowrap text-[16px] text-ink/70 transition-colors hover:text-ink"
              >
                {t(`nav.${k}`)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <LanguageSwitcher className="nav-item" />
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-expanded={menu}
              aria-label={t("nav.menu")}
              className="nav-item grid size-10 place-items-center rounded-full text-ink/70 hover:bg-ink/10 md:hidden"
            >
              <Icon name={menu ? "close" : "menu"} size={20} />
            </button>
          </div>
        </div>

        {/* ---------- Mobile dropdown ---------- */}
        <AnimatePresence>
          {menu && (
            <motion.nav
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full mt-2 flex flex-col rounded-3xl border border-ink/10 bg-paper/95 p-2 shadow-[0_8px_30px_rgba(20,23,28,0.1)] backdrop-blur-md md:hidden"
            >
              {LINKS.map((k) => (
                <a
                  key={k}
                  href={`#${k}`}
                  onClick={() => setMenu(false)}
                  className="rounded-2xl px-4 py-3 text-[15px] text-ink/80 hover:bg-ink/10"
                >
                  {t(`nav.${k}`)}
                </a>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
