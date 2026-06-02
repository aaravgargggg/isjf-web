"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function Brochure() {
  const sectionRef = useRef<HTMLElement>(null);
  const brochureRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(brochureRef.current, {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        rotateY: -30,
        opacity: 0,
        scale: 0.8,
        duration: 1.5,
        ease: "power3.out",
      });

      gsap.to(brochureRef.current, {
        rotateY: 5,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <section
      ref={sectionRef}
      id="brochure"
      className="relative overflow-hidden py-32 md:py-48"
      data-cursor-color="#B88746"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
              Official Document
            </p>
            <h2 className="mt-4 font-display text-[clamp(40px,5vw,72px)] font-extrabold tracking-tight text-[#F5F7FA]">
              Event Brochure
            </h2>
            <p className="mt-4 font-body text-base text-[rgba(245,247,250,0.6)]">
              Download the complete guide to ISJF 2026 — event schedules, rules,
              registration details, and everything you need to know.
            </p>
            <button
              onClick={handleDownload}
              className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#D4AF37]/30 bg-white/[0.06] px-8 py-4 font-body text-sm tracking-[0.15em] uppercase text-[#F5F7FA] backdrop-blur-md transition-all duration-500 hover:border-[#D4AF37]/60 hover:scale-105"
            >
              {downloaded ? "Download Started" : "Download Brochure"}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#D4AF37]">
                <path d="M8 2v8M8 10l3-3M8 10L5 7M3 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* 3D Brochure */}
          <div className="flex items-center justify-center perspective-[1200px]">
            <div
              ref={brochureRef}
              className="relative h-80 w-56 transition-transform duration-700 md:h-96 md:w-64"
              style={{
                transformStyle: "preserve-3d",
                transform: hovered ? "rotateY(-15deg) rotateX(5deg) scale(1.05)" : "rotateY(-8deg) rotateX(2deg)",
              }}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
            >
              {/* Back page */}
              <div
                className="absolute inset-0 rounded-lg border border-white/[0.08] bg-[#101826] shadow-2xl transition-all duration-700"
                style={{
                  transform: hovered ? "translateZ(-8px) translateX(4px)" : "translateZ(-4px)",
                  boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
                }}
              >
                <div className="flex h-full flex-col items-center justify-center p-6">
                  <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#8248E5] to-[#D4AF37] opacity-60" />
                  <p className="mt-4 font-display text-sm font-bold text-[#F5F7FA]">ISJF 2026</p>
                </div>
              </div>

              {/* Front page */}
              <div
                className="absolute inset-0 overflow-hidden rounded-lg border border-[#D4AF37]/20 bg-gradient-to-br from-[#101826] to-[#08090D] shadow-2xl transition-all duration-700"
                style={{
                  transform: hovered ? "translateZ(8px) translateX(-4px)" : "translateZ(4px)",
                  boxShadow: hovered
                    ? "0 40px 80px rgba(212,175,55,0.15), 0 30px 60px rgba(0,0,0,0.5)"
                    : "0 30px 60px rgba(0,0,0,0.5)",
                }}
              >
                <div
                  className="absolute inset-0 opacity-40"
                  style={{
                    backgroundImage: "url(/images/isjf-logo.png)",
                    backgroundSize: "70%",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "center",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/60" />
                <div className="relative flex h-full flex-col justify-end p-6">
                  <p className="font-display text-lg font-bold text-[#F5F7FA]">ISJF 2026</p>
                  <p className="font-accent text-sm italic text-[#D4AF37]">Official Brochure</p>
                </div>

                {downloaded && (
                  <div className="download-burst pointer-events-none absolute inset-0 flex items-center justify-center">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div
                        key={i}
                        className="absolute h-2 w-2 rounded-full bg-[#D4AF37]"
                        style={{
                          animation: `burst ${0.6}s ease-out forwards`,
                          animationDelay: `${i * 0.03}s`,
                          transform: `rotate(${i * 30}deg) translateY(0)`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
