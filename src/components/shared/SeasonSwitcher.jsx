import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { SEASONS } from "@/constants/seasons.js";

export default function SeasonSwitcher({ season, onChange, className = "" }) {
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("hero.season.title", { defaultValue: "Season" })}
      className={`inline-flex items-center gap-1 rounded-full border border-ink/5 bg-white/80 p-1 shadow-[0_8px_30px_rgba(27,36,51,0.08)] backdrop-blur-md ${className}`}
    >
      {SEASONS.map(({ key, icon: SeasonIcon, label }) => {
        const active = season === key;
        const name = t(`hero.season.${key}`, { defaultValue: label });
        return (
          <button
            key={key}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={active}
            onClick={() => onChange(key)}
            className={`relative grid size-9 place-items-center rounded-full transition-colors ${
              active ? "text-paper" : "text-ink/60 hover:text-ink"
            }`}
          >
            {/* the dark pill slides between buttons */}
            {active && (
              <motion.span
                layoutId="season-pill"
                className="absolute inset-0 rounded-full bg-ink"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <SeasonIcon size={18} strokeWidth={1.9} className="relative z-10" />
          </button>
        );
      })}
    </div>
  );
}
