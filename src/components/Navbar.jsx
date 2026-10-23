import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";

const LINKS = ["home", "about", "projects", "contact"];

// Every direct piece carries .nav-item so Hero can stagger them in
export default function Navbar() {
  const { t } = useTranslation();
  return (
    <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 lg:px-10">
      <a
        href="#home"
        className="nav-item flex items-center gap-2 text-sm font-medium"
      >
        <span className="size-3 rounded-full bg-sun" />
        {t("hero.name")}
      </a>

      <nav className="hidden gap-8 md:flex">
        {LINKS.map((k) => (
          <a
            key={k}
            href={`#${k}`}
            className="nav-item whitespace-nowrap text-sm text-ink/70 transition-colors hover:text-ink"
          >
            {t(`nav.${k}`)}
          </a>
        ))}
      </nav>

      <LanguageSwitcher className="nav-item" />
    </header>
  );
}
