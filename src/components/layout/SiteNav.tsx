"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import clsx from "clsx";
import { getRegisterHref } from "@/lib/auth";

const EVENT_NAV = [
  { label: "Meraki", href: "/events/meraki" },
  { label: "TechVista", href: "/events/techvista" },
  { label: "Sciencia", href: "/events/sciencia" },
  { label: "Sollertia", href: "/events/sollertia" },
  { label: "Legacy Quest", href: "/events/legacy-quest" },
  { label: "Jhankaar Beats", href: "/events/jhankaar-beats" },
] as const;

interface SiteNavProps {
  variant?: "home" | "minimal";
}

export default function SiteNav({ variant = "home" }: SiteNavProps) {
  const [scrolled, setScrolled] = useState(false);
  const [visible, setVisible] = useState(variant === "minimal");
  const [registerHref, setRegisterHref] = useState("/register");

  useEffect(() => {
    setRegisterHref(getRegisterHref());
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (variant === "home") {
      const timer = setTimeout(() => setVisible(true), 6000);
      return () => {
        window.removeEventListener("scroll", onScroll);
        clearTimeout(timer);
      };
    }
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  return (
    <nav
      className={clsx(
        "fixed top-0 left-0 right-0 z-[100] transition-all duration-700",
        visible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0",
        scrolled || variant === "minimal"
          ? "border-b border-white/[0.06] bg-[#08090D]/90 backdrop-blur-xl"
          : "bg-transparent",
      )}
    >
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-4 md:gap-6 md:px-8 md:py-5">
        <Link
          href="/"
          className="shrink-0 font-display text-base font-bold tracking-tight text-[#F5F7FA] md:text-lg"
        >
          ISJF<span className="text-[#D4AF37]">.</span>2026
        </Link>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-3 overflow-x-auto scrollbar-none md:gap-5 lg:gap-7">
          {EVENT_NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="shrink-0 whitespace-nowrap font-body text-[9px] tracking-[0.12em] uppercase text-[rgba(245,247,250,0.65)] transition-colors duration-300 hover:text-[#D4AF37] md:text-[10px] md:tracking-[0.15em]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <Link
          href={registerHref}
          className="shrink-0 rounded-full border border-[#D4AF37]/30 bg-white/[0.06] px-4 py-2 font-body text-[9px] tracking-[0.15em] uppercase text-[#F5F7FA] backdrop-blur-md transition-all hover:border-[#D4AF37]/60 md:px-5 md:text-[10px]"
        >
          Register
        </Link>
      </div>
    </nav>
  );
}
