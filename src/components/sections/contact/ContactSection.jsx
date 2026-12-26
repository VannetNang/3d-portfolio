import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ContactCanvas from "@/components/canvas/ContactCanvas";
import Icon from "@/components/shared/Icon";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const spring = { type: "spring", stiffness: 400, damping: 17 };
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sun";

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white/70 px-4 py-3 text-sm text-ink placeholder:text-ink/40 backdrop-blur-xs transition-colors focus:border-sun focus:bg-white focus:outline-none sm:text-base";

export default function ContactSection({ ready = true }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage;
  const root = useRef(null);

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | success | error

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: form.name,
          email: form.email,
          message: form.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );

      setStatus("success");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      console.error("EmailJS error:", err);
      setStatus("error");
    }
  };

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

          gsap.from(q(".ct-head > *"), {
            autoAlpha: 0,
            y: 36,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: q(".ct-head")[0],
              start: "top 85%",
              end: "bottom 15%",
              toggleActions,
              invalidateOnRefresh: true,
            },
          });

          gsap
            .timeline({
              defaults: { ease: "power3.out" },
              scrollTrigger: {
                trigger: q(".ct-grid")[0],
                start: "top 80%",
                end: "bottom 20%",
                toggleActions,
                invalidateOnRefresh: true,
              },
            })
            .from(q(".ct-canvas"), {
              autoAlpha: 0,
              x: -off,
              scale: 0.95,
              duration: 0.95,
            })
            .from(
              q(".ct-form"),
              {
                autoAlpha: 0,
                x: off,
                y: 28,
                duration: 0.85,
              },
              0.12,
            );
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
      id="contact"
      ref={root}
      className="relative overflow-x-clip py-24 md:py-32"
    >
      <div className="mx-auto w-[90%] lg:w-[80%]">
        <header className="ct-head mb-12 flex flex-col gap-4 md:mb-16">
          <p className="flex items-center gap-3 font-mono text-sm text-ink/60">
            <span className="text-sun">04</span>
            <span aria-hidden="true" className="h-px w-10 bg-sun" />
            {t("contact.label")}
          </p>
          <h2 className="text-4xl font-semibold sm:text-5xl lg:text-6xl">
            {t("contact.title")}
          </h2>
          <p className="max-w-xl text-base text-ink/70 lg:text-lg">
            {t("contact.intro")}
          </p>
        </header>

        <div className="ct-grid grid items-stretch gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: Interactive 3D Office Diorama */}
          <div className="ct-canvas relative min-w-0">
            <ContactCanvas />
          </div>

          {/* Right: 3-Field Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="ct-form flex h-full min-w-0 flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-name"
                className="font-mono text-sm font-medium text-ink/80"
              >
                {t("contact.name_label")}
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder={t("contact.name_placeholder")}
                className={inputClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="contact-email"
                className="font-mono text-sm font-medium text-ink/80"
              >
                {t("contact.email_label")}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder={t("contact.email_placeholder")}
                className={inputClass}
              />
            </div>

            <div className="flex flex-1 flex-col gap-2">
              <label
                htmlFor="contact-message"
                className="font-mono text-sm font-medium text-ink/80"
              >
                {t("contact.message_label")}
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                value={form.message}
                onChange={handleChange}
                placeholder={t("contact.message_placeholder")}
                className={`${inputClass} min-h-35 flex-1 resize-none`}
              />
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-4 pt-2">
              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={spring}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper disabled:opacity-60 ${focusRing}`}
              >
                {status === "sending"
                  ? t("contact.sending")
                  : t("contact.submit")}
                <Icon name="arrowUpRight" size={16} />
              </motion.button>

              {status === "success" && (
                <p className="text-sm font-medium text-emerald-700">
                  {t("contact.success")}
                </p>
              )}
              {status === "error" && (
                <p className="text-sm font-medium text-red-600">
                  {t("contact.error")}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
