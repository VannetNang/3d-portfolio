import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { LANGUAGES, changeLanguage } from "../../utils/i18n";
import Icon from "./Icon";
import Flag from "./Flag";

/**
 * A globe button. Tapping it slides a language sheet up from the bottom.
 * `className` goes on the button, so the navbar can animate it.
 */
export default function LanguageSwitcher({ className = "" }) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const current = i18n.resolvedLanguage;

  // Esc closes; page doesn't scroll behind the sheet
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const choose = (code) => {
    setOpen(false);
    changeLanguage(code);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("nav.language")}
        aria-haspopup="dialog"
        className={`grid size-10 place-items-center rounded-full text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink ${className}`}
      >
        <Icon name="globe" size={24} />
      </button>

      {/* Portal: the navbar has backdrop-blur, which would trap a fixed child inside it */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                key="backdrop"
                className="fixed inset-0 z-90 bg-ink/30 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setOpen(false)}
              />

              <motion.div
                key="sheet"
                role="dialog"
                aria-modal="true"
                aria-label={t("nav.language")}
                className="fixed inset-x-0 bottom-0 z-91 mx-auto w-full max-w-lg rounded-t-[28px] bg-white px-4 pb-8 pt-3 shadow-[0_-12px_40px_rgba(27,36,51,0.18)]"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 34, stiffness: 340 }}
                // drag the sheet down to dismiss
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 0.5 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 100 || info.velocity.y > 500)
                    setOpen(false);
                }}
              >
                <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-ink/15" />

                <ul className="flex flex-col gap-2">
                  {LANGUAGES.map(({ code, name }) => {
                    const active = current === code;
                    return (
                      <li key={code}>
                        <button
                          type="button"
                          onClick={() => choose(code)}
                          aria-pressed={active}
                          className={`flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left transition-colors ${
                            active ? "bg-emerald-50" : "hover:bg-ink/5"
                          }`}
                        >
                          <Flag code={code} size={34} />
                          <span
                            lang={code}
                            className="flex-1 text-lg font-medium text-ink"
                          >
                            {name}
                          </span>
                          <span
                            className={`grid size-6 place-items-center rounded-full border-2 ${
                              active ? "border-emerald-600" : "border-ink/20"
                            }`}
                          >
                            {active && (
                              <span className="size-3 rounded-full bg-emerald-600" />
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
