import { useTranslation } from "react-i18next";
import { LANGUAGES } from "../utils/i18n";
import Icon from "./Icon";

export default function LanguageSwitcher({ className = "" }) {
  const { i18n } = useTranslation();
  const current = i18n.resolvedLanguage;

  return (
    <div
      role="group"
      aria-label="Language"
      className={`inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 backdrop-blur ${className}`}
    >
      <Icon name="globe" size={16} className="mx-1.5 opacity-60" />
      {LANGUAGES.map(({ code, label, name }) => (
        <button
          key={code}
          type="button"
          lang={code}
          title={name}
          aria-pressed={current === code}
          onClick={() => i18n.changeLanguage(code)}
          className={`rounded-full px-3 py-1 text-sm transition-colors ${
            current === code
              ? "bg-white text-black"
              : "text-white/70 hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
