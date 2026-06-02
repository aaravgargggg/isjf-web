"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { EVENT_DATE } from "@/lib/constants";
import { LOGO_PETALS, getPetalLayout } from "@/lib/petals";

function getTimeLeft() {
  const now = new Date();
  const diff = EVENT_DATE.getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function CountdownDigit({ value, label }: { value: number; label: string }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    if (value !== prevRef.current) {
      gsap.fromTo(
        `.digit-${label}`,
        { filter: "blur(8px)", scale: 1.1, opacity: 0.5 },
        { filter: "blur(0px)", scale: 1, opacity: 1, duration: 0.6, ease: "power3.out" },
      );
      setDisplay(value);
      prevRef.current = value;
    }
  }, [value, label]);

  return (
    <div className="flex flex-col items-center">
      <span
        className={`digit-${label} font-display text-[clamp(48px,8vw,100px)] font-extrabold tabular-nums text-[#F5F7FA]`}
        style={{ textShadow: "0 0 40px rgba(212,175,55,0.2)" }}
      >
        {String(display).padStart(2, "0")}
      </span>
      <span className="mt-2 font-body text-[10px] tracking-[0.3em] uppercase text-[rgba(245,247,250,0.4)]">
        {label}
      </span>
    </div>
  );
}

export default function Countdown() {
  const sectionRef = useRef<HTMLElement>(null);
  const [time, setTime] = useState(getTimeLeft);

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".countdown-title", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 70%",
        },
        filter: "blur(12px)",
        y: 60,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out",
      });

      gsap.from(".countdown-digit-wrap", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        delay: 0.3,
      });

      gsap.to(".countdown-petal", {
        rotation: 360,
        duration: 60,
        repeat: -1,
        ease: "none",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="countdown"
      className="relative overflow-hidden py-32 md:py-48"
      data-cursor-color="#D4AF37"
    >
      {/* Rotating petal ring — real shard artwork */}
      <div className="countdown-petal pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 opacity-[0.07]">
        {LOGO_PETALS.map((petal) => {
          const { assemblyRadius } = getPetalLayout(280);
          const orbit = assemblyRadius * 2.8;
          return (
            <div
              key={petal.id}
              className="absolute left-1/2 top-1/2"
              style={{
                width: 56,
                height: 56,
                marginLeft: -28,
                marginTop: -28,
                transform: `rotate(${petal.angle}deg) translateY(-${orbit}px)`,
              }}
            >
              <div className="relative h-full w-full">
                <Image
                  src={petal.src}
                  alt=""
                  fill
                  className="object-contain"
                  sizes="56px"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-6 text-center">
        <h2 className="countdown-title font-display text-[clamp(60px,10vw,160px)] font-extrabold leading-[0.9] tracking-tight text-[#F5F7FA]">
          18 AUGUST
          <br />
          <span className="text-[#D4AF37]">2026</span>
        </h2>

        <div className="countdown-digit-wrap mt-16 flex justify-center gap-6 md:gap-12">
          <CountdownDigit value={time.days} label="Days" />
          <span className="font-display text-4xl text-[#D4AF37]/30 md:text-6xl">:</span>
          <CountdownDigit value={time.hours} label="Hours" />
          <span className="font-display text-4xl text-[#D4AF37]/30 md:text-6xl">:</span>
          <CountdownDigit value={time.minutes} label="Minutes" />
          <span className="font-display text-4xl text-[#D4AF37]/30 md:text-6xl">:</span>
          <CountdownDigit value={time.seconds} label="Seconds" />
        </div>

        <p className="mt-12 font-accent text-xl italic text-[rgba(245,247,250,0.5)] md:text-2xl">
          The countdown to excellence begins
        </p>
      </div>
    </section>
  );
}
