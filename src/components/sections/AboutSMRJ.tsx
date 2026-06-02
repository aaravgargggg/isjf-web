"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function AboutSMRJ() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".smrj-image", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        y: 40,
        opacity: 0,
        duration: 1.5,
        ease: "power3.out",
      });

      gsap.to(".smrj-parallax-bg", {
        yPercent: 15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.from(".smrj-text > *", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 65%" },
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="campus"
      className="relative overflow-hidden py-32 md:py-48"
      data-cursor-color="#D4AF37"
    >
      {/* Subtle golden gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#D4AF37]/[0.02] to-transparent" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div className="smrj-text order-2 lg:order-1">
            <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
              The Host Institution
            </p>
            <h2 className="mt-4 font-display text-[clamp(36px,5vw,64px)] font-extrabold leading-[0.95] tracking-tight text-[#F5F7FA]">
              About SMRJ
            </h2>
            <p className="mt-6 font-body text-base leading-relaxed text-[rgba(245,247,250,0.65)] md:text-lg">
              Seth M.R. Jaipuria School, Lucknow stands as a beacon of conscious transformation
              and academic excellence. With its state-of-the-art campus and commitment to
              holistic education, SMRJ provides the perfect stage for ISJF 2026.
            </p>
            <p className="mt-4 font-accent text-xl italic text-[#D4AF37]">
              तमसो मा ज्योतिर्गमय
            </p>
            <p className="mt-2 font-body text-sm text-[rgba(245,247,250,0.45)]">
              School of Conscious Transformation
            </p>

            <div className="mt-10 flex flex-wrap gap-6">
              {["Excellence", "Innovation", "Legacy", "Community"].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[#D4AF37]/20 bg-white/[0.03] px-5 py-2 font-body text-xs tracking-[0.15em] uppercase text-[rgba(245,247,250,0.6)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="smrj-image relative order-1 lg:order-2">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/[0.06]">
              <div className="smrj-parallax-bg absolute inset-0 scale-110">
                <Image
                  src="/images/campus-hero.png"
                  alt="Seth M.R. Jaipuria School Campus"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090D]/80 via-[#08090D]/20 to-transparent" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(212,175,55,0.08),transparent_60%)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
