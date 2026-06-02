"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import PetalLayer from "@/components/logo/PetalLayer";
import LogoMark from "@/components/logo/LogoMark";
import {
  animateLogoReveal,
  animatePetalsToSlots,
  PETAL_STAGE_SIZE,
  setPetalsScattered,
} from "@/lib/petal-animations";

interface PreloaderProps {
  onComplete: () => void;
}

const LOGO_SIZE = PETAL_STAGE_SIZE.preloader;

export default function Preloader({ onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      setPetalsScattered(".preloader-petal", LOGO_SIZE, 0);
      gsap.set(".preloader-title", { opacity: 0 });
      gsap.set(".preloader-logo", { opacity: 0, scale: 0.94 });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.to(containerRef.current, {
            opacity: 0,
            duration: 1.2,
            ease: "power3.inOut",
            onComplete,
          });
        },
      });

      // Phase 1–2: six petals emerge and assemble into the emblem
      tl.add(() => setPhase(1), 0);
      animatePetalsToSlots(tl, ".preloader-petal", LOGO_SIZE, 0.2);

      tl.to(".preloader-ring", {
        scale: 1,
        opacity: 1,
        duration: 1.4,
        ease: "power2.out",
      }, "-=1.4");

      tl.to(".preloader-pulse", {
        scale: 3.2,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out",
      }, "-=0.6");

      tl.add(() => setPhase(2), "-=1.8");
      animateLogoReveal(tl, ".preloader-petal", ".preloader-logo", "-=0.3");

      // Phase 3: Typography reveal
      tl.add(() => setPhase(3), "+=0.2");
      tl.to(".preloader-title", { opacity: 1, duration: 0.01 });
      tl.set(".preloader-letter", {
        opacity: 0,
        filter: "blur(20px)",
        scale: 1.4,
        letterSpacing: "0.3em",
      });

      tl.to(".preloader-letter", {
        opacity: 1,
        filter: "blur(0px)",
        scale: 1,
        letterSpacing: "-0.02em",
        duration: 0.8,
        stagger: 0.06,
        ease: "power4.out",
      });

      // Phase 4: Cinematic transition
      tl.add(() => setPhase(4), "+=0.6");
      tl.to(".preloader-logo-wrap", {
        scale: 8,
        opacity: 0,
        filter: "blur(30px)",
        duration: 1.5,
        ease: "power4.in",
      });

      tl.to(".preloader-fragment", {
        opacity: 1,
        scale: 1,
        duration: 0.01,
      }, "-=1.2");

      tl.to(".preloader-fragment", {
        x: () => (Math.random() - 0.5) * 800,
        y: () => (Math.random() - 0.5) * 800,
        opacity: 0,
        scale: 0,
        duration: 1.2,
        stagger: 0.02,
        ease: "power3.in",
      }, "-=1");
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="preloader fixed inset-0 z-[10000] flex items-center justify-center bg-black"
    >
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 60 }).map((_, i) => (
          <div
            key={i}
            className="absolute h-0.5 w-0.5 rounded-full bg-white/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${4 + Math.random() * 6}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <div className="preloader-logo-wrap relative" style={{ width: LOGO_SIZE, height: LOGO_SIZE }}>
        <div
          className="preloader-ring absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF37]/40 opacity-0"
          style={{ width: LOGO_SIZE * 0.85, height: LOGO_SIZE * 0.85 }}
        />

        <PetalLayer classPrefix="preloader-petal" stageSize={LOGO_SIZE} />

        <LogoMark
          className="preloader-logo pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0"
          size={LOGO_SIZE}
          priority
        />

        <div
          className="preloader-pulse absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF37]/60 opacity-0"
          style={{ width: LOGO_SIZE * 0.55, height: LOGO_SIZE * 0.55 }}
        />
      </div>

      <div className="preloader-title pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex overflow-hidden">
          {"JAIPURIA FEST".split("").map((char, i) => (
            <span
              key={i}
              className="preloader-letter font-display text-[clamp(60px,12vw,180px)] font-extrabold leading-none text-[#F5F7FA]"
              style={{
                display: char === " " ? "inline" : "inline-block",
                width: char === " " ? "0.3em" : undefined,
              }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="preloader-fragment absolute left-1/2 top-1/2 h-2 w-2 rounded-sm bg-[#D4AF37]/60 opacity-0"
          />
        ))}
      </div>

      <div className="absolute bottom-10 font-body text-[10px] tracking-[0.4em] uppercase text-white/20">
        {phase === 0 && "Initializing"}
        {phase === 1 && "Formation"}
        {phase === 2 && "Assembly"}
        {phase === 3 && "Reveal"}
        {phase === 4 && "Transition"}
      </div>
    </div>
  );
}
