import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import en from "../locale/en.json";
import km from "../locale/kh.json";
import ja from "../locale/jp.json";

export const LANGUAGES = [
  { code: "en", label: "English", name: "English" },
  { code: "km", label: "ខ្មែរ", name: "ភាសាខ្មែរ" },
  { code: "ja", label: "日本語", name: "日本語" },
];

// Keep <html lang> in sync (drives font + line-height rules in index.css)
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
    load: "languageOnly", // "ja-JP" -> "ja"
    interpolation: { escapeValue: false }, // React already escapes
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "lang",
    },
  });

export default i18n;
