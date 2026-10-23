import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Navbar from "../components/Navbar";

export default function Hero({ ready = false }) {
  // 1) Hidden start state, applied before first paint
  useGSAP(
    () => {
      gsap.set(".nav-item", { autoAlpha: 0, y: -16 });
      gsap.set(".hero-fade", { autoAlpha: 0, y: 24 });
      gsap.set(".hero-canvas", { autoAlpha: 0, scale: 0.94 });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!ready) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(".nav-item", { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 })
        .to(
          ".hero-fade",
          { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.1 },
          "-=0.45",
        )
        .to(".hero-canvas", { autoAlpha: 1, scale: 1, duration: 1.2 }, "<");
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section id="home" className="relative min-h-screen overflow-hidden">
      <Navbar />
    </section>
  );
}
