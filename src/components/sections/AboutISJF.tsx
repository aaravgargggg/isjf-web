"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { STATS, TIMELINE } from "@/lib/constants";

function AnimatedStat({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const triggered = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !triggered.current) {
          triggered.current = true;
          const obj = { val: 0 };
          gsap.to(obj, {
            val: value,
            duration: 2,
            ease: "power2.out",
            onUpdate: () => setCount(Math.round(obj.val)),
          });
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div ref={ref} className="text-center">
      <span className="font-display text-5xl font-extrabold text-[#D4AF37] md:text-6xl">
        {count}{suffix}
      </span>
      <p className="mt-2 font-body text-xs tracking-[0.15em] uppercase text-[rgba(245,247,250,0.5)]">
        {label}
      </p>
    </div>
  );
}

export default function AboutISJF() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".about-visual", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        x: -60,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
      });

      gsap.from(".about-content > *", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 65%" },
        x: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
      });

      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item, i) => {
        gsap.from(item, {
          scrollTrigger: { trigger: item, start: "top 85%" },
          x: 40,
          opacity: 0,
          duration: 0.8,
          delay: i * 0.1,
          ease: "power3.out",
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative overflow-hidden py-32 md:py-48"
      data-cursor-color="#79BCEB"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-16 px-6 lg:grid-cols-2">
        {/* Left: Visuals */}
        <div className="about-visual relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.06]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url(/images/isjf-logo.png)",
                backgroundSize: "80%",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "center",
                filter: "brightness(0.8)",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/40" />

            {/* Animated overlays */}
            <div className="absolute inset-0">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute h-px w-full bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent"
                  style={{
                    top: `${15 + i * 14}%`,
                    animation: `shimmer-h ${4 + i}s ease-in-out infinite`,
                    animationDelay: `${i * 0.5}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Stats grid */}
          <div className="mt-8 grid grid-cols-2 gap-8">
            {STATS.map((stat) => (
              <AnimatedStat key={stat.label} {...stat} />
            ))}
          </div>
        </div>

        {/* Right: Content */}
        <div className="about-content">
          <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
            Our Story
          </p>
          <h2 className="mt-4 font-display text-[clamp(40px,5vw,72px)] font-extrabold leading-[0.95] tracking-tight text-[#F5F7FA]">
            About ISJF
          </h2>
          <p className="mt-6 font-body text-base leading-relaxed text-[rgba(245,247,250,0.65)] md:text-lg">
            The Inter-School Jaipuria Fest is more than a competition — it is a cinematic
            celebration of talent, creativity, and legacy. For over a decade, ISJF has brought
            together the brightest minds from schools across the region to compete, collaborate,
            and create unforgettable moments.
          </p>
          <p className="mt-4 font-accent text-lg italic text-[#D4AF37]/80">
            Six worlds. One legacy. Infinite possibilities.
          </p>

          {/* Timeline */}
          <div className="mt-12 space-y-8 border-l border-white/[0.08] pl-8">
            {TIMELINE.map((item) => (
              <div key={item.year} className="timeline-item relative">
                <div className="absolute -left-[37px] top-1 h-3 w-3 rounded-full border border-[#D4AF37]/50 bg-[#08090D]" />
                <span className="font-display text-sm font-bold tracking-wider text-[#D4AF37]">
                  {item.year}
                </span>
                <h4 className="mt-1 font-display text-xl font-bold text-[#F5F7FA]">
                  {item.title}
                </h4>
                <p className="mt-1 font-body text-sm text-[rgba(245,247,250,0.55)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
