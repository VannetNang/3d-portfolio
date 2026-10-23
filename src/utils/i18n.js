import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "../locale/en.json";
import km from "../locale/kh.json";
import ja from "../locale/jp.json";

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "km", name: "ភាសាខ្មែរ" },
  { code: "ja", name: "日本語" },
];

// Keep <html lang> in sync (drives line-height rules in index.css)
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = i18n.resolvedLanguage || lng;
});

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      km: { translation: km },
      ja: { translation: ja },
    },
    supportedLngs: ["en", "km", "ja"],
    fallbackLng: "en",
    load: "languageOnly",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "lang",
    },
  });

/* ------------------------------------------------------------------
   Font loading, so switching language never causes a font "pop":
   the language's font files are fully loaded BEFORE the text changes.
------------------------------------------------------------------ */
const FONT_FOR = { en: "Inter", km: "Kantumruy Pro", ja: "Zen Kaku Gothic New" };
const SAMPLE = { en: "Aa", km: "ខ្មែរ ភាសា", ja: "日本語 あ" };
const WEIGHTS = [400, 500, 600, 700];

const loadFonts = (code) =>
  Promise.all(
    WEIGHTS.map((w) =>
      document.fonts.load(`${w} 16px "${FONT_FOR[code]}"`, SAMPLE[code]),
    ),
  );

// Use this instead of i18n.changeLanguage()
export async function changeLanguage(code) {
  try {
    if (document.fonts?.load) {
      // never block the UI for more than 0.9s on a slow connection
      await Promise.race([
        loadFonts(code),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]);
    }
  } catch {
    /* ignore: fall through and switch anyway */
  }
  return i18n.changeLanguage(code);
}

// Download every language's fonts in the background once the browser is idle
export function warmFonts() {
  if (!document.fonts?.load) return;
  const run = () =>
    Object.keys(FONT_FOR).forEach((c) => loadFonts(c).catch(() => {}));
  if ("requestIdleCallback" in window) requestIdleCallback(run);
  else setTimeout(run, 1500);
}

export default i18n;
