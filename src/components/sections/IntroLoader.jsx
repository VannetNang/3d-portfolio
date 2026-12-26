import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/* Palette (same values as the @theme tokens in the CSS).
   Taken from the 3D room: walls, wood, window, plants. */
const INK = "#14171c"; // sumi black
const SUN = "#e0391d"; // 朱 shu, main accent
const RURI = "#1e50a2"; // 瑠璃 lapis blue
const TOKIWA = "#1b7a4b"; // 常磐 evergreen
const YAMABUKI = "#e8a200"; // 山吹 gold

// pathLength="1" makes dasharray/offset of 1 work for any shape
const hidden = { strokeDasharray: 1, strokeDashoffset: 1 };

/* ------------------------------------------------------------------
   Edge-to-edge waves. Every path starts at x = 0 and ends at x = W,
   so the drawing always runs from the left edge to the right edge.
   One wave per palette colour; the orange one carries the pen tip.
------------------------------------------------------------------ */
const W = 1440;
const H = 240;

const wave = (amp, freq, phase) => {
  let d = "";
  for (let x = 0; x <= W; x += 12) {
    const y = H / 2 + amp * Math.sin((x / W) * freq * Math.PI * 2 + phase);
    d += `${x ? "L" : "M"}${x} ${y.toFixed(1)}`;
  }
  return d;
};

const WAVES = [
  { d: wave(60, 1.1, 4.0), w: 2, o: 0.9, c: YAMABUKI },
  { d: wave(48, 2.2, 0), w: 2.2, o: 1, c: RURI },
  { d: wave(36, 3.4, 1.3), w: 2, o: 0.9, c: TOKIWA },
  { d: wave(26, 1.5, 2.6), w: 2.8, o: 1, c: SUN, head: true },
];

// Ruler along the bottom edge: small tick every 12px, tall tick every 60px
const TICKS = {
  backgroundImage: `linear-gradient(90deg, ${INK} 1px, transparent 1px), linear-gradient(90deg, ${INK} 1px, transparent 1px)`,
  backgroundSize: "12px 6px, 60px 14px",
  backgroundPosition: "0 100%, 0 100%",
  backgroundRepeat: "repeat-x",
};

// Progress bar: one flat vermilion line, like a ruled stamp
const BAR = { backgroundColor: SUN };

// Split by grapheme so Khmer/Japanese clusters are never torn apart
const split = (str) =>
  typeof Intl !== "undefined" && Intl.Segmenter
    ? Array.from(
        new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(str),
        (s) => s.segment,
      )
    : Array.from(str);

function Chars({ text, className }) {
  return split(text).map((c, i) => (
    <span key={i} aria-hidden="true" className={`${className} inline-block`}>
      {c === " " ? "\u00A0" : c}
    </span>
  ));
}

export default function IntroLoader({ onComplete, onReveal }) {
  const { t } = useTranslation();
  const root = useRef(null);
  const counter = useRef(null);
  const welcome = t("intro.welcome");

  // Always call the latest callbacks without re-running the animation
  const cb = useRef({ onComplete, onReveal });
  useEffect(() => {
    cb.current = { onComplete, onReveal };
  });

  useGSAP(
    () => {
      const q = (s) => root.current.querySelector(s);

      // ---------- Initial states ----------
      gsap.set(".rule", { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(".vguide", { scaleY: 0, transformOrigin: "50% 0%" });
      gsap.set(".ticks", { clipPath: "inset(0 100% 0 0)" });
      gsap.set(".bar", { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(".sun", { scale: 0 });
      gsap.set(".char, .echo-char", {
        yPercent: 115,
        rotate: 8,
        transformOrigin: "0% 100%",
      });
      gsap.set(".fade", { autoAlpha: 0 });
      gsap.set(".head", { autoAlpha: 0 });
      gsap.set(".echo", { xPercent: 2, yPercent: 6 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        onComplete: () => cb.current.onComplete?.(),
      });

      const T0 = 0.2; // start
      const DRAW = 2.4; // seconds for a wave to cross the screen
      const END = 3.6; // counter reaches 100 here (waves finish ~3.0, so ~0.6s hold)

      // ---------- 1. Drafting lines, all drawn from the left edge ----------
      tl.to(".rule", { scaleX: 1, duration: 1.4, ease: "power3.inOut" }, T0)
        .to(
          ".vguide",
          { scaleY: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.15 },
          T0,
        )
        .to(".ticks", { clipPath: "inset(0 0% 0 0)", duration: 2.2 }, T0 + 0.2);

      // ---------- 2. Waves: left edge -> right edge ----------
      tl.to(
        ".wave:not(.wave-head)",
        { strokeDashoffset: 0, duration: DRAW, stagger: 0.15 },
        T0 + 0.1,
      );

      // The orange wave carries a glowing "pen tip" along its path
      const path = q(".wave-head");
      const dot = q(".head");
      const band = q(".band");
      const len = path.getTotalLength();
      const pr = { v: 0 };
      let bw = 0;
      let bh = 0;
      tl.set(".head", { autoAlpha: 1 }, T0 + 0.1)
        .to(
          pr,
          {
            v: 1,
            duration: DRAW,
            onStart: () => {
              const r = band.getBoundingClientRect();
              bw = r.width;
              bh = r.height;
            },
            onUpdate: () => {
              path.style.strokeDashoffset = 1 - pr.v;
              const pt = path.getPointAtLength(pr.v * len);
              gsap.set(dot, { x: (pt.x / W) * bw, y: (pt.y / H) * bh });
            },
          },
          T0 + 0.1,
        )
        .to(
          ".head",
          { scale: 3, autoAlpha: 0, duration: 0.4, ease: "power2.out" },
          T0 + 0.1 + DRAW,
        );

      // ---------- 3. The sun lands behind the waves ----------
      tl.to(".sun", { scale: 1, duration: 0.9, ease: "back.out(1.7)" }, 1.0);
      gsap.to(".orbit", { rotation: 240, duration: 3.8, ease: "none" });

      // ---------- 4. Giant headline: ink + blue echo that slides into register ----------
      tl.to(
        ".char",
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.1,
          ease: "power4.out",
          stagger: 0.09,
        },
        0.7,
      )
        .to(
          ".echo-char",
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.09,
          },
          0.95,
        )
        .to(".fade", { autoAlpha: 1, duration: 0.7 }, 0.8)
        .to(
          ".echo",
          { xPercent: 0, yPercent: 0, duration: 1.8, ease: "power2.inOut" },
          1.6,
        );

      // ---------- 5. Counter + progress, same clock ----------
      const p = { v: 0 };
      tl.to(
        p,
        {
          v: 100,
          duration: END - T0,
          ease: "power1.inOut",
          onUpdate: () => {
            if (counter.current)
              counter.current.textContent = String(Math.round(p.v)).padStart(
                3,
                "0",
              );
          },
        },
        T0,
      )
        .to(".bar", { scaleX: 1, duration: END - T0, ease: "power1.inOut" }, T0)
        // outlined numerals fill with ink as they hit 100
        .to(".counter", { color: INK, duration: 0.4 }, END - 0.4);

      // ---------- 6. Exit: swipe the whole sheet UP, hero waits underneath ----------
      tl.addLabel("exit", END + 0.1)
        // headline drops out while the sheet rises: opposing motion
        .to(
          ".char, .echo-char",
          { yPercent: 115, duration: 0.6, ease: "power3.in", stagger: 0.03 },
          "exit",
        )
        .call(() => cb.current.onReveal?.(), null, "exit+=0.1")
        .to(
          root.current,
          { yPercent: -100, duration: 1.1, ease: "expo.inOut" },
          "exit+=0.1",
        );

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tl.timeScale(3);
      }
    },
    { scope: root },
  );

  const sizeClass =
    "text-[clamp(4rem,13vw,13rem)] font-semibold whitespace-nowrap";

  return (
    <div
      ref={root}
      role="status"
      aria-live="polite"
      aria-label={t("intro.loading")}
      className="fixed inset-0 z-100 h-dvh overflow-hidden"
    >
      {/* The sheet: same grid paper as the whole site, so the swipe reveals matching paper */}
      <div className="sheet paper-grid absolute inset-0 overflow-hidden text-ink">
        {/* margin guides + top rule (all drawn on load) */}
        <div className="vguide absolute inset-y-0 left-[5vw] w-px bg-ink/20" />
        <div className="vguide absolute inset-y-0 right-[5vw] w-px bg-ink/20" />
        <div className="rule absolute inset-x-0 top-[max(4.25rem,9dvh)] h-px bg-ink/40" />

        <div className="fade absolute left-[5vw] top-[max(1.25rem,3dvh)] flex items-center gap-2 pl-3 text-sm">
          <span className="size-2 animate-pulse rounded-full bg-sun" />
          <span>{t("intro.loading")}</span>
        </div>

        {/* ---------- Wave band ---------- */}
        <div className="band absolute inset-x-0 top-[42%] h-[clamp(180px,24vmin,260px)] -translate-y-1/2 lg:top-[40%]">
          {/* sun + dashed orbit */}
          <div className="sun absolute left-1/2 top-0 aspect-square h-full -translate-x-1/2 lg:left-auto lg:right-[10vw] lg:translate-x-0">
            <div className="absolute inset-[12%] rounded-full bg-sun" />
            <svg
              viewBox="0 0 100 100"
              className="orbit absolute inset-0 h-full w-full"
              fill="none"
              stroke={INK}
              strokeWidth="0.5"
              strokeDasharray="1.5 2.5"
              aria-hidden="true"
            >
              <circle cx="50" cy="50" r="49" />
            </svg>
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {WAVES.map((s, i) => (
              <path
                key={i}
                className={`wave ${s.head ? "wave-head" : ""}`}
                d={s.d}
                pathLength="1"
                strokeWidth={s.w}
                strokeOpacity={s.o}
                stroke={s.c}
                style={hidden}
              />
            ))}
          </svg>

          <div
            aria-hidden="true"
            className="head absolute left-0 top-0 -ml-2 -mt-2 size-4 rounded-full bg-sun"
            style={{ boxShadow: "0 0 0 6px rgba(224,57,29,.15)" }}
          />
        </div>

        {/* ---------- Headline ---------- */}
        <div className="absolute bottom-[15dvh] left-[5vw] pl-3">
          <div className="overflow-hidden py-[0.15em]">
            <div
              className={`relative ${sizeClass}`}
              style={{ lineHeight: "var(--lh-heading)" }}
            >
              <h1 aria-label={welcome}>
                <Chars text={welcome} className="char" />
              </h1>
              <div
                aria-hidden="true"
                className="echo absolute inset-0"
                style={{
                  color: "transparent",
                  WebkitTextStroke: `1px ${SUN}`,
                }}
              >
                <Chars text={welcome} className="echo-char" />
              </div>
            </div>
          </div>
        </div>

        {/* ---------- Counter (outlined, fills at 100) ---------- */}
        <div
          className="counter fade absolute bottom-[5dvh] right-[5vw] pr-3 text-[clamp(3rem,9vw,9rem)] font-semibold leading-none tabular-nums"
          style={{ color: "transparent", WebkitTextStroke: `1px ${INK}` }}
          aria-hidden="true"
        >
          <span ref={counter}>000</span>
          <span className="align-top text-[0.3em]">%</span>
        </div>

        {/* ---------- Ruler + progress along the bottom edge ---------- */}
        <div
          className="ticks absolute inset-x-0 bottom-0.75 h-3.5"
          style={TICKS}
          aria-hidden="true"
        />
        <div className="bar absolute inset-x-0 bottom-0 h-0.75" style={BAR} />
      </div>
    </div>
  );
}
