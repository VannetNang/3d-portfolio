import { useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Pure CSS/Tailwind front-facing MacBook-style laptop mockup.
 *
 * Hooks for animation (GSAP targets these classes):
 *  .lm-lid     the screen half, so it can "open" like a real lid
 *  .lm-screen  the display itself, so the picture can fade on after the lid opens
 */
export default function LaptopMockup({
  src,
  alt = "",
  label = "",
  accent = "var(--color-ink)",
  className = "",
}) {
  const [failed, setFailed] = useState(!src);

  return (
    <div
      className={`relative mx-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${className}`}
    >
      {/* soft contact shadow directly on the paper grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[6%] -bottom-4 h-6 rounded-[50%] bg-ink/20 blur-xl"
      />

      {/* ---------- Lid: crisp silver rim + glossy dark bezel + camera + screen ---------- */}
      <div
        className="lm-lid relative rounded-t-[0.95rem] rounded-b-[3px] border border-[#cbd5e1] p-[2.2%] pb-[2.6%] shadow-[0_12px_32px_rgba(15,23,42,0.16)]"
        style={{
          backgroundImage:
            "linear-gradient(160deg, #111827 0%, #0f172a 65%, #090d16 100%)",
        }}
      >
        {/* camera dot */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[1.15%] size-1.5 -translate-x-1/2 rounded-full bg-white/25 ring-1 ring-white/15"
        />

        <div className="lm-screen relative aspect-16/10 overflow-hidden rounded-[0.35rem] bg-[#0f172a]">
          {failed ? (
            <Placeholder label={label} accent={accent} />
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              draggable={false}
              onError={() => setFailed(true)}
              className="size-full object-cover object-top transition-[object-position] duration-4000 ease-in-out group-hover:object-bottom"
            />
          )}

          {/* faint glass glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(115deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 36%)",
            }}
          />
        </div>
      </div>

      {/* ---------- Base: sleek horizontal aluminum lip with thumb notch ---------- */}
      <div
        aria-hidden="true"
        className="relative mx-[-4.5%] h-2.5 rounded-b-[0.9rem] rounded-t-xs border-t border-white/80 sm:h-3"
        style={{
          backgroundImage:
            "linear-gradient(180deg, #e5e7eb 0%, #cbd5e1 55%, #94a3b8 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.85), 0 6px 14px rgba(15,23,42,0.16)",
        }}
      >
        <span className="absolute left-1/2 top-0 h-1.5 w-[15%] -translate-x-1/2 rounded-b-md bg-[#475569]/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]" />
      </div>
    </div>
  );
}

/* Shown when a screenshot is missing: tinted grid + the project name */
function Placeholder({ label, accent }) {
  const { t } = useTranslation();

  return (
    <div
      className="grid size-full place-items-center"
      style={{
        backgroundColor: `color-mix(in srgb, ${accent} 10%, white)`,
        backgroundImage:
          "linear-gradient(rgba(20,23,28,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(20,23,28,0.06) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <div className="px-6 text-center">
        <p className="font-mono text-[10px] text-ink/50 sm:text-xs">
          {t("projects.preview")}
        </p>
        <p className="mt-1 text-sm font-semibold text-ink sm:text-lg">
          {label}
        </p>
      </div>
    </div>
  );
}
