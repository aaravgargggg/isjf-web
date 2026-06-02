"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import PetalLayer from "@/components/logo/PetalLayer";
import LogoMark from "@/components/logo/LogoMark";
import { LOGO_PETALS, getPetalSlot } from "@/lib/petals";
import { animateLogoReveal, PETAL_STAGE_SIZE } from "@/lib/petal-animations";

const STAGE = PETAL_STAGE_SIZE.footer;

export default function Footer() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      });

      LOGO_PETALS.forEach((petal, i) => {
        const { scatter, assembly } = getPetalSlot(i, STAGE);
        tl.from(
          `.footer-petal:nth-child(${i + 1})`,
          {
            x: scatter.x,
            y: scatter.y,
            rotation: petal.angle * 0.12,
            opacity: 0,
            scale: 0.4,
            duration: 1.4,
            ease: "power3.out",
          },
          i * 0.1,
        );
        tl.to(
          `.footer-petal:nth-child(${i + 1})`,
          {
            x: assembly.x,
            y: assembly.y,
            rotation: 0,
            duration: 1.2,
            ease: "power4.inOut",
          },
          0.8 + i * 0.05,
        );
      });

      animateLogoReveal(tl, ".footer-petal", ".footer-logo", 1.6);

      tl.from(
        ".footer-title",
        {
          filter: "blur(12px)",
          y: 40,
          opacity: 0,
          duration: 1.2,
          ease: "power4.out",
        },
        2,
      );

      tl.from(
        ".footer-sub",
        { opacity: 0, y: 20, duration: 1, ease: "power3.out" },
        2.3,
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={sectionRef}
      className="relative overflow-hidden bg-black py-32 md:py-48"
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
        <div className="relative mb-16" style={{ width: STAGE, height: STAGE }}>
          <PetalLayer classPrefix="footer-petal" stageSize={STAGE} />
          <LogoMark
            className="footer-logo pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0"
            size={STAGE}
          />
        </div>

        <h2 className="footer-title font-display text-[clamp(48px,8vw,120px)] font-bold leading-[0.95] tracking-tight text-[#F5F7FA]">
          SEE YOU AT
          <br />
          ISJF 2026
        </h2>

        <p className="footer-sub mt-6 font-accent text-xl italic text-[#D4AF37] md:text-2xl">
          Where every moment becomes a masterpiece
        </p>

        <div className="mt-16 flex flex-wrap justify-center gap-8 font-body text-xs tracking-[0.15em] uppercase text-[rgba(245,247,250,0.3)]">
          <a href="#events" className="transition-colors hover:text-[#D4AF37]">Events</a>
          <a href="#about" className="transition-colors hover:text-[#D4AF37]">About</a>
          <a href="#campus" className="transition-colors hover:text-[#D4AF37]">Campus</a>
          <a href="#contact" className="transition-colors hover:text-[#D4AF37]">Contact</a>
        </div>

        <p className="mt-12 font-body text-[10px] tracking-[0.2em] text-[rgba(245,247,250,0.15)]">
          © 2026 Seth M.R. Jaipuria School · Inter-School Jaipuria Fest
        </p>
      </div>
    </footer>
  );
}
