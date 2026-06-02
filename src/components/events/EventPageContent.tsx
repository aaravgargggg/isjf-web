"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import type { EventPageData } from "@/lib/events-data";
import RegisterButton from "@/components/ui/RegisterButton";

interface EventPageContentProps {
  event: EventPageData;
}

export default function EventPageContent({ event }: EventPageContentProps) {
  const heroRef = useRef<HTMLElement>(null);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".event-hero-reveal", {
        filter: "blur(14px)",
        y: 50,
        opacity: 0,
        duration: 1.4,
        stagger: 0.12,
        ease: "power4.out",
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const handleDownload = () => {
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <main className="relative">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 pt-24 pb-20"
        style={{ "--event-color": event.color } as React.CSSProperties}
        data-cursor-color={event.color}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background: `radial-gradient(ellipse at 50% 30%, ${event.color}22, transparent 65%)`,
          }}
        />
        <div className="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full blur-[120px] opacity-20" style={{ background: event.color }} />
        <div className="pointer-events-none absolute -left-20 bottom-1/4 h-80 w-80 rounded-full blur-[100px] opacity-15" style={{ background: event.color }} />

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <Link
              href="/#events"
              className="event-hero-reveal mb-8 inline-flex items-center gap-2 font-body text-xs tracking-[0.2em] uppercase text-[rgba(245,247,250,0.45)] transition-colors hover:text-[#D4AF37]"
            >
              ← All Worlds
            </Link>
            <p
              className="event-hero-reveal font-body text-xs tracking-[0.4em] uppercase"
              style={{ color: `${event.color}cc` }}
            >
              ISJF 2026 · Event World
            </p>
            <h1 className="event-hero-reveal mt-4 font-display text-[clamp(56px,10vw,120px)] font-extrabold leading-[0.9] tracking-tight text-[#F5F7FA]">
              {event.name}
            </h1>
            <p className="event-hero-reveal mt-4 font-accent text-2xl italic md:text-3xl" style={{ color: event.color }}>
              {event.tagline}
            </p>
            <p className="event-hero-reveal mt-6 max-w-lg font-body text-base leading-relaxed text-[rgba(245,247,250,0.65)] md:text-lg">
              {event.heroBlurb}
            </p>
            <div className="event-hero-reveal mt-8 flex flex-wrap gap-3">
              {event.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full border px-4 py-1.5 font-body text-[10px] tracking-[0.12em] uppercase text-[rgba(245,247,250,0.6)]"
                  style={{ borderColor: `${event.color}33`, background: `${event.color}0d` }}
                >
                  {h}
                </span>
              ))}
            </div>
            <div className="event-hero-reveal mt-10">
              <RegisterButton accentColor={event.color} />
            </div>
          </div>

          <div className="event-hero-reveal relative mx-auto aspect-square w-full max-w-md">
            <div
              className="absolute inset-0 rounded-full opacity-30 blur-3xl"
              style={{ background: event.color }}
            />
            <Image
              src={event.petalSrc}
              alt={event.name}
              fill
              className="object-contain drop-shadow-[0_0_80px_rgba(0,0,0,0.5)]"
              priority
              sizes="(max-width: 768px) 80vw, 400px"
            />
          </div>
        </div>
      </section>

      {/* Teaser */}
      <section className="relative py-24 md:py-32" data-cursor-color={event.color}>
        <div className="mx-auto max-w-5xl px-6">
          <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
            Official Teaser
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#F5F7FA] md:text-5xl">
            Experience {event.name}
          </h2>
          <div className="relative mt-10 aspect-video overflow-hidden rounded-2xl border border-white/[0.08]">
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(135deg, ${event.color}18, #08090D 50%, #101826)`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-xl transition-transform duration-500 hover:scale-105"
                style={{ borderColor: `${event.color}44` }}
                aria-label="Play teaser"
              >
                <div className="ml-1 h-0 w-0 border-y-[10px] border-l-[18px] border-y-transparent border-l-[#F5F7FA]" />
              </button>
            </div>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,#08090D_100%)] opacity-80" />
            <p className="absolute bottom-6 left-6 font-accent text-sm italic text-[rgba(245,247,250,0.5)]">
              Teaser releasing soon
            </p>
          </div>
        </div>
      </section>

      {/* Brochure */}
      <section className="relative border-t border-white/[0.06] py-24 md:py-32">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 px-6 md:grid-cols-2">
          <div>
            <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
              Event Brochure
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#F5F7FA] md:text-4xl">
              Download the {event.name} Guide
            </h2>
            <p className="mt-4 font-body text-sm leading-relaxed text-[rgba(245,247,250,0.55)]">
              Schedules, rules, categories, and registration details for {event.name} at ISJF 2026.
            </p>
            <button
              type="button"
              onClick={handleDownload}
              className="mt-8 inline-flex items-center gap-3 rounded-full border bg-white/[0.06] px-7 py-3.5 font-body text-xs tracking-[0.15em] uppercase text-[#F5F7FA] backdrop-blur-md transition-all duration-500 hover:scale-[1.02]"
              style={{ borderColor: `${event.color}44` }}
            >
              {downloaded ? "Download Started" : "Download Brochure"}
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M8 2v8M8 10l3-3M8 10L5 7M3 12h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="relative mx-auto h-64 w-44 md:h-80 md:w-56">
            <div
              className="absolute inset-0 rounded-lg border"
              style={{
                borderColor: `${event.color}33`,
                background: `linear-gradient(160deg, ${event.color}22, #101826)`,
                boxShadow: `0 30px 60px ${event.color}15`,
              }}
            >
              <div className="relative h-full w-full p-6">
                <Image src={event.petalSrc} alt="" fill className="object-contain p-4 opacity-80" sizes="200px" />
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className="font-display text-xs font-bold text-[#F5F7FA]">{event.name}</p>
                <p className="font-accent text-[10px] italic" style={{ color: event.color }}>
                  ISJF 2026
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-24 text-center md:py-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background: `radial-gradient(ellipse at center, ${event.color}15, transparent 70%)`,
          }}
        />
        <div className="relative z-10 px-6">
          <h2 className="font-display text-3xl font-bold text-[#F5F7FA] md:text-5xl">
            Ready to compete?
          </h2>
          <p className="mx-auto mt-4 max-w-md font-accent text-lg italic text-[rgba(245,247,250,0.5)]">
            Join {event.name} at ISJF 2026 and make your mark.
          </p>
          <div className="mt-10 flex justify-center">
            <RegisterButton accentColor={event.color} />
          </div>
        </div>
      </section>
    </main>
  );
}
