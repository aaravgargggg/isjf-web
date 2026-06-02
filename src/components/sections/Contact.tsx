"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".contact-form > *", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });

      gsap.from(".network-line", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        scaleX: 0,
        opacity: 0,
        duration: 1.5,
        stagger: 0.2,
        ease: "power3.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative overflow-hidden py-32 md:py-48"
      data-cursor-color="#46B7C5"
    >
      {/* Network lines background */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="network-line absolute h-px origin-left bg-gradient-to-r from-transparent via-[#46B7C5]/20 to-transparent"
            style={{
              top: `${20 + i * 15}%`,
              left: `${5 + i * 10}%`,
              right: `${10 + i * 5}%`,
            }}
          />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={`node-${i}`}
            className="absolute h-1.5 w-1.5 rounded-full bg-[#46B7C5]/30"
            style={{
              left: `${10 + i * 12}%`,
              top: `${25 + (i % 3) * 20}%`,
              animation: `pulse-glow ${3 + i * 0.5}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6">
        <div className="text-center">
          <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
            Get in Touch
          </p>
          <h2 className="mt-4 font-display text-[clamp(40px,5vw,72px)] font-extrabold tracking-tight text-[#F5F7FA]">
            Contact Us
          </h2>
          <p className="mt-4 font-accent text-lg italic text-[#D4AF37]/70">
            Begin your journey to ISJF 2026
          </p>
        </div>

        <form
          className="contact-form mt-12 space-y-6"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <InputField
              label="Name"
              name="name"
              focused={focused}
              setFocused={setFocused}
            />
            <InputField
              label="School"
              name="school"
              focused={focused}
              setFocused={setFocused}
            />
          </div>
          <InputField
            label="Email"
            name="email"
            type="email"
            focused={focused}
            setFocused={setFocused}
          />
          <div>
            <label className="mb-2 block font-body text-xs tracking-[0.15em] uppercase text-[rgba(245,247,250,0.4)]">
              Message
            </label>
            <textarea
              name="message"
              rows={4}
              className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-4 font-body text-sm text-[#F5F7FA] outline-none backdrop-blur-md transition-all duration-500 focus:border-[#46B7C5]/40 focus:bg-white/[0.06] focus:shadow-[0_0_30px_rgba(70,183,197,0.1)]"
              onFocus={() => setFocused("message")}
              onBlur={() => setFocused(null)}
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full border border-[#D4AF37]/30 bg-white/[0.06] py-4 font-body text-sm tracking-[0.2em] uppercase text-[#F5F7FA] backdrop-blur-md transition-all duration-500 hover:border-[#D4AF37]/60 hover:shadow-[0_0_40px_rgba(212,175,55,0.1)]"
          >
            Send Message
          </button>
        </form>
      </div>
    </section>
  );
}

function InputField({
  label,
  name,
  type = "text",
  focused,
  setFocused,
}: {
  label: string;
  name: string;
  type?: string;
  focused: string | null;
  setFocused: (v: string | null) => void;
}) {
  const isFocused = focused === name;
  return (
    <div>
      <label className="mb-2 block font-body text-xs tracking-[0.15em] uppercase text-[rgba(245,247,250,0.4)]">
        {label}
      </label>
      <input
        type={type}
        name={name}
        className="w-full rounded-xl border border-white/[0.08] bg-white/[0.04] px-5 py-4 font-body text-sm text-[#F5F7FA] outline-none backdrop-blur-md transition-all duration-500 focus:border-[#46B7C5]/40 focus:bg-white/[0.06] focus:shadow-[0_0_30px_rgba(70,183,197,0.1)]"
        onFocus={() => setFocused(name)}
        onBlur={() => setFocused(null)}
        style={{
          boxShadow: isFocused ? "0 0 30px rgba(70,183,197,0.08)" : undefined,
        }}
      />
    </div>
  );
}
