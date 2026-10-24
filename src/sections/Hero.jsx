import HeroLeft from "@/components/sections/hero/HeroLeft";

export default function Hero({ ready = false }) {
  return (
    <section id="home" className="relative flex min-h-screen items-center">
      {/* 90% wide on mobile (5% breathing room each side), 80% on desktop */}
      <div className="mx-auto grid w-[90%] grid-cols-1 items-center gap-10 pb-16 lg:w-[80%] lg:grid-cols-2 lg:gap-8">
        <HeroLeft ready={ready} />

        {/* Right half: the 3D canvas goes here in the next step */}
        <div aria-hidden="true" className="hidden min-h-[60vh] lg:block" />
      </div>
    </section>
  );
}