"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import PetalLayer from "@/components/logo/PetalLayer";
import LogoMark from "@/components/logo/LogoMark";
import { PETAL_STAGE_SIZE, scrubPetalsAssembly } from "@/lib/petal-animations";

const STAGE = PETAL_STAGE_SIZE.assembly;

export default function LogoAssembly() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: "top top",
          end: "+=220%",
          scrub: 1,
          pin: true,
        },
      });

      scrubPetalsAssembly(tl, ".assembly-petal", ".assembly-logo", STAGE);

      tl.fromTo(
        ".assembly-shockwave",
        { scale: 0, opacity: 0.7 },
        { scale: 4.5, opacity: 0, ease: "none" },
        0.88,
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} id="logo-assembly" className="relative bg-[#08090D]">
      <div
        ref={triggerRef}
        className="relative flex h-screen items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute h-0.5 w-0.5 rounded-full bg-[#D4AF37]/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animation: `float ${5 + Math.random() * 5}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>

        <div className="relative" style={{ width: STAGE, height: STAGE }}>
          <PetalLayer classPrefix="assembly-petal" stageSize={STAGE} />

          <LogoMark
            className="assembly-logo pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0"
            size={STAGE}
          />

          <div
            className="assembly-shockwave pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#D4AF37]/50 opacity-0"
            style={{ width: STAGE * 0.7, height: STAGE * 0.7 }}
          />
        </div>

        <p className="absolute bottom-16 font-accent text-lg italic text-[#D4AF37]/50">
          Where six worlds unite
        </p>
      </div>
    </section>
  );
}
