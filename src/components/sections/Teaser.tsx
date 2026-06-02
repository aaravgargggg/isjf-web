"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useMagnetic } from "@/hooks/useMagnetic";

export default function Teaser() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoWrapRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const { ref: playRef, onMouseMove, onMouseLeave, onMouseEnter } = useMagnetic<HTMLButtonElement>(0.3);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        videoWrapRef.current,
        { scale: 0.6, borderRadius: "24px", opacity: 0.5 },
        {
          scale: 1,
          borderRadius: "0px",
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "center center",
            scrub: 1,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="teaser"
      className="relative py-32 md:py-48"
      data-cursor-color="#8248E5"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
            Official Teaser
          </p>
          <h2 className="mt-4 font-display text-[clamp(40px,6vw,80px)] font-bold tracking-tight text-[#F5F7FA]">
            Witness the Vision
          </h2>
        </div>

        <div
          ref={videoWrapRef}
          className="relative mx-auto aspect-video max-w-5xl overflow-hidden"
          style={{ transformOrigin: "center center" }}
        >
          {/* Cinematic video placeholder */}
          <div className="absolute inset-0 bg-[#101826]">
            <div className="absolute inset-0 bg-gradient-to-br from-[#8248E5]/20 via-[#08090D] to-[#46B7C5]/20" />
            <div
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage: "url(/images/campus-hero.png)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "brightness(0.4) contrast(1.2)",
              }}
            />
          </div>

          {/* Cinematic overlays */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,#08090D_100%)] opacity-70" />
          <div className="absolute inset-0 mix-blend-overlay opacity-20">
            <div className="h-full w-full bg-gradient-to-r from-[#8248E5]/30 via-transparent to-[#46B7C5]/30" />
          </div>

          {/* Play button */}
          {!playing && (
            <button
              ref={playRef}
              className="absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-xl transition-all duration-500 hover:scale-110 hover:border-[#D4AF37]/50 hover:bg-white/[0.12]"
              onClick={() => setPlaying(true)}
              onMouseMove={onMouseMove}
              onMouseLeave={onMouseLeave}
              onMouseEnter={onMouseEnter}
              aria-label="Play teaser"
            >
              <div className="ml-1 h-0 w-0 border-y-[12px] border-l-[20px] border-y-transparent border-l-[#F5F7FA]" />
              <div className="absolute inset-0 rounded-full border border-[#D4AF37]/0 transition-all duration-500 hover:border-[#D4AF37]/30" />
            </button>
          )}

          {playing && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="font-accent text-2xl italic text-[#D4AF37]">
                Teaser coming soon
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
