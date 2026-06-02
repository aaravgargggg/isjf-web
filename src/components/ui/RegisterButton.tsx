"use client";

import { useEffect, useState } from "react";
import { getRegisterHref } from "@/lib/auth";
import clsx from "clsx";

interface RegisterButtonProps {
  className?: string;
  label?: string;
  accentColor?: string;
}

export default function RegisterButton({
  className,
  label = "Register Now",
  accentColor = "#D4AF37",
}: RegisterButtonProps) {
  const [href, setHref] = useState("/register");

  useEffect(() => {
    setHref(getRegisterHref());
  }, []);

  return (
    <a
      href={href}
      className={clsx(
        "group relative inline-flex items-center justify-center overflow-hidden rounded-full",
        "border px-8 py-4 font-body text-sm tracking-[0.15em] uppercase text-[#F5F7FA]",
        "backdrop-blur-md transition-all duration-500 hover:scale-[1.03]",
        className,
      )}
      style={{
        borderColor: `${accentColor}55`,
        background: "rgba(255,255,255,0.06)",
        boxShadow: `0 0 0 0 ${accentColor}00`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${accentColor}99`;
        e.currentTarget.style.boxShadow = `0 0 40px ${accentColor}22`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${accentColor}55`;
        e.currentTarget.style.boxShadow = `0 0 0 0 ${accentColor}00`;
      }}
    >
      <span
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent to-transparent transition-transform duration-700 group-hover:translate-x-full"
        style={{
          backgroundImage: `linear-gradient(90deg, transparent, ${accentColor}33, transparent)`,
        }}
      />
      <span className="relative z-10">{label}</span>
    </a>
  );
}
