import { useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Pure CSS/Tailwind laptop. Everything is sized in % of its own width, so it
 * scales cleanly from a phone to a wide column.
 *
 * Props
 *  src     screenshot url (16:10 fits exactly; taller images scroll on hover)
 *  alt     image description
 *  label   text for the placeholder when there is no image (e.g. project title)
 *  accent  CSS colour for the placeholder tint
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
    <div className={`relative mx-auto w-full ${className}`}>
      {/* soft contact shadow on the "desk" */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[8%] -bottom-4 h-6 rounded-[50%] bg-ink/25 blur-xl"
      />

      {/* ---------- Lid: bezel + camera + screen ---------- */}
      <div className="lm-lid relative rounded-t-[1.1rem] rounded-b-md bg-ink p-[2.4%] pb-[2.8%]">
        {/* camera dot */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[1.2%] size-1.5 -translate-x-1/2 rounded-full bg-paper/30 ring-2 ring-paper/10"
        />

        <div className="lm-screen group relative aspect-16/10 overflow-hidden rounded-[0.4rem] bg-paper">
          {failed ? (
            <Placeholder label={label} accent={accent} />
          ) : (
            <img
              src={src}
              alt={alt}
              loading="lazy"
              draggable={false}
              onError={() => setFailed(true)}
              className="h-full w-full object-cover object-top transition-[object-position] duration-[4s] ease-in-out group-hover:object-bottom"
            />
          )}

          {/* faint glass glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(115deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 38%)",
            }}
          />
        </div>
      </div>

      {/* ---------- Base: slightly wider than the lid, with the thumb notch ---------- */}
      <div
        aria-hidden="true"
        className="relative mx-[-3%] h-3 rounded-b-[1.2rem] rounded-t-xs border-t border-white/60 sm:h-3.5"
        style={{
          backgroundImage:
            "linear-gradient(to bottom, #eef0f4 0%, #cfd3da 62%, #aeb4be 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.85), 0 2px 6px rgba(20,23,28,0.12)",
        }}
      >
        <span className="absolute left-1/2 top-0 h-1.5 w-[15%] -translate-x-1/2 rounded-b-md bg-ink/25 shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]" />
      </div>
    </div>
  );
}

/* Shown when a screenshot is missing: tinted grid + the project name */
function Placeholder({ label, accent }) {
  const { t } = useTranslation();

  return (
    <div
      className="grid h-full w-full place-items-center"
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
