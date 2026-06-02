"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { EVENTS } from "@/lib/constants";
import clsx from "clsx";

function EventCard({ event }: { event: (typeof EVENTS)[number] }) {
  return (
    <Link
      href={event.href}
      className="event-card group block h-full"
      data-cursor-color={event.color}
    >
      <div
        className={clsx(
          "relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.04] p-6 backdrop-blur-xl md:p-7",
          "transition-all duration-500 ease-out",
          "hover:-translate-y-1 hover:border-white/[0.14] hover:bg-white/[0.07]",
        )}
        style={{ boxShadow: `0 12px 40px ${event.color}0c` }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(ellipse at 50% 0%, ${event.color}16, transparent 65%)`,
          }}
        />

        <div className="relative mx-auto mb-4 h-20 w-20 shrink-0 transition-transform duration-500 group-hover:scale-105 md:h-24 md:w-24">
          <Image src={event.petalSrc} alt="" fill className="object-contain" sizes="96px" />
        </div>

        <div
          className="mb-3 h-0.5 w-10 rounded-full transition-all duration-500 group-hover:w-14"
          style={{ background: event.color }}
        />

        <h3 className="font-display text-2xl font-bold leading-tight tracking-tight text-[#F5F7FA] md:text-3xl">
          {event.name}
        </h3>

        <p className="mt-2 flex-1 font-body text-sm leading-relaxed text-[rgba(245,247,250,0.5)]">
          {event.description}
        </p>

        <p
          className="mt-4 font-body text-[10px] tracking-[0.2em] uppercase text-[rgba(245,247,250,0.35)] transition-colors duration-300 group-hover:text-[rgba(245,247,250,0.7)]"
          style={{ color: undefined }}
        >
          <span style={{ color: event.color }}>Explore →</span>
        </p>
      </div>
    </Link>
  );
}

/** Display order for homepage grid */
const GRID_ORDER = [
  "meraki",
  "techvista",
  "sciencia",
  "sollertia",
  "legacy-quest",
  "jhankaar-beats",
] as const;

export default function EventsUniverse() {
  const sectionRef = useRef<HTMLElement>(null);

  const orderedEvents = GRID_ORDER.map(
    (id) => EVENTS.find((e) => e.id === id)!,
  ).filter(Boolean);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".events-heading", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%" },
        filter: "blur(10px)",
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: "power4.out",
      });

      gsap.from(".event-card", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
        opacity: 0,
        y: 28,
        duration: 0.9,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="events"
      className="relative overflow-hidden py-28 md:py-36"
      data-cursor-color="#8248E5"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/3 h-96 w-96 rounded-full bg-[#8248E5]/5 blur-[120px]" />
        <div className="absolute right-1/4 bottom-1/3 h-80 w-80 rounded-full bg-[#B88746]/5 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="events-heading mb-12 text-center md:mb-16">
          <p className="font-body text-xs tracking-[0.4em] uppercase text-[rgba(245,247,250,0.4)]">
            Six Worlds of Talent
          </p>
          <h2 className="mt-4 font-display text-[clamp(48px,7vw,100px)] font-extrabold tracking-tight text-[#F5F7FA]">
            Events Universe
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-accent text-lg italic text-[#D4AF37]/70">
            Choose your world — each path leads to a dedicated experience
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
          {orderedEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </div>
    </section>
  );
}
