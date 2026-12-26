import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import Icon from "@/components/shared/Icon";

const spring = { type: "spring", stiffness: 400, damping: 17 };
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun";

const NAV_LINKS = [
  { key: "projects", href: "#projects" },
  { key: "experience", href: "#experience" },
  { key: "contact", href: "#contact" },
];

const SOCIAL_LINKS = [
  { label: "GitHub", icon: "github", href: "https://github.com/VannetNang" },
  {
    label: "LinkedIn",
    icon: "linkedin",
    href: "https://www.linkedin.com/in/vannetnang/",
  },
  { label: "Email", icon: "mail", href: "mailto:vannetnang59@gmail.com" },
];

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-ink/10 py-14 md:py-16">
      <div className="mx-auto w-[90%] lg:w-[80%]">
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          {/* Left: Brand & tagline */}
          <div className="flex max-w-md flex-col gap-3">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToTop();
              }}
              className={`w-fit font-mono text-base font-semibold tracking-wide text-ink ${focusRing}`}
            >
              nangvannet<span className="text-sun">.cv</span>
            </a>
            <p className="text-base leading-relaxed text-ink/70">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Right: Quick nav & socials with icons */}
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-6"
            >
              {NAV_LINKS.map((link) => (
                <a
                  key={link.key}
                  href={link.href}
                  className={`text-base text-ink/75 transition-colors hover:text-ink ${focusRing}`}
                >
                  {t(`footer.nav.${link.key}`)}
                </a>
              ))}
            </nav>

            <div className="flex flex-wrap items-center gap-5 xl:border-l xl:border-ink/15 xl:pl-6">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target={social.href.startsWith("http") ? "_blank" : undefined}
                  rel={
                    social.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className={`inline-flex items-center gap-2 font-mono text-sm text-ink/70 transition-colors hover:text-sun ${focusRing}`}
                >
                  <Icon name={social.icon} size={18} />
                  <span>{social.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar: Copyright & Back to top */}
        <div className="mt-10 flex flex-col-reverse items-start justify-between gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center">
          <p className="font-mono text-sm text-ink/55">
            © {year} Nang Vannet. {t("footer.rights")}
          </p>

          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={spring}
            className={`inline-flex items-center gap-2 font-mono text-sm text-ink/75 transition-colors hover:text-sun ${focusRing}`}
          >
            {t("footer.back_to_top")}
            <Icon name="arrowUpRight" size={16} className="-rotate-45" />
          </motion.button>
        </div>
      </div>
    </footer>
  );
}
