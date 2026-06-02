"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import GlassButton from "@/components/ui/GlassButton";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title entrance
      gsap.fromTo(
        titleRef.current,
        {
          filter: "blur(20px)",
          scale: 1.15,
          letterSpacing: "0.2em",
          opacity: 0,
        },
        {
          filter: "blur(0px)",
          scale: 1,
          letterSpacing: "-0.03em",
          opacity: 1,
          duration: 2,
          ease: "power4.out",
          delay: 0.5,
        },
      );

      gsap.fromTo(
        taglineRef.current,
        { opacity: 0, y: 40, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.8, ease: "power3.out", delay: 1.2 },
      );

      gsap.fromTo(
        ".hero-cta",
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 1.8 },
      );

      // Parallax layers on scroll
      const layers = [
        { sel: ".hero-layer-sky", speed: 0.2 },
        { sel: ".hero-layer-building", speed: 0.4 },
        { sel: ".hero-layer-palms", speed: 0.55 },
        { sel: ".hero-layer-grass", speed: 0.75 },
      ];

      layers.forEach(({ sel, speed }) => {
        gsap.to(sel, {
          yPercent: speed * 40,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      gsap.to(".hero-content", {
        yPercent: -20,
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".hero-vignette", {
        opacity: 0.9,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative h-[200vh]"
      data-cursor-color="#D4AF37"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Layer 1: Sky */}
        <div className="hero-layer-sky absolute inset-0 bg-gradient-to-b from-[#0a1628] via-[#101826] to-[#08090D]" />

        {/* Layer 2: Building */}
        <div className="hero-layer-building absolute inset-0">
          <Image
            src="/images/campus-hero.png"
            alt="Seth M.R. Jaipuria School Campus"
            fill
            priority
            className="object-cover object-center scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#08090D]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/60" />
        </div>

        {/* Layer 3: Palms overlay (simulated parallax element) */}
        <div className="hero-layer-palms pointer-events-none absolute inset-0">
          <div className="absolute right-[15%] top-[20%] h-64 w-8 rounded-full bg-gradient-to-b from-transparent via-[#1a2a1a]/30 to-transparent blur-sm" />
          <div className="absolute right-[20%] top-[15%] h-80 w-10 rounded-full bg-gradient-to-b from-transparent via-[#1a2a1a]/20 to-transparent blur-md" />
        </div>

        {/* Layer 4: Foreground grass */}
        <div className="hero-layer-grass absolute bottom-0 left-0 right-0 h-1/4 bg-gradient-to-t from-[#08090D] via-[#0a1a0a]/40 to-transparent" />

        {/* Atmospheric fog */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#08090D_100%)] opacity-60" />
        <div className="hero-vignette absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#08090D_90%)] opacity-50" />

        {/* Bloom overlay */}
        <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-20">
          <div className="absolute left-1/4 top-1/3 h-96 w-96 rounded-full bg-[#79BCEB]/10 blur-[100px]" />
          <div className="absolute right-1/4 bottom-1/3 h-80 w-80 rounded-full bg-[#D4AF37]/10 blur-[80px]" />
        </div>

        {/* Content */}
        <div className="hero-content relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="mb-6 font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.5)]">
            Inter-School Jaipuria Fest
          </p>
          <h1
            ref={titleRef}
            className="font-display text-[clamp(90px,12vw,190px)] font-extrabold leading-[0.85] tracking-tight text-[#F5F7FA]"
          >
            ISJF 2026
          </h1>
          <p
            ref={taglineRef}
            className="tagline-shimmer mt-8 font-accent text-[clamp(24px,3vw,42px)] italic text-[#D4AF37]"
          >
            Innovate. Inspire. Inculcate.
          </p>
          <div className="hero-cta mt-12">
            <GlassButton href="#events">Explore the Worlds</GlassButton>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <div className="flex flex-col items-center gap-2">
            <span className="font-body text-[10px] tracking-[0.3em] uppercase text-white/30">Scroll</span>
            <div className="h-10 w-px bg-gradient-to-b from-[#D4AF37]/60 to-transparent animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
}
