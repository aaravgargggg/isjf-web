"use client";

import { useMagnetic } from "@/hooks/useMagnetic";
import clsx from "clsx";

interface GlassButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}

export default function GlassButton({
  children,
  onClick,
  href,
  className,
}: GlassButtonProps) {
  const classes = clsx(
    "group relative inline-flex items-center justify-center overflow-hidden rounded-full",
    "border border-[#D4AF37]/30 bg-white/[0.06] px-8 py-4",
    "font-body text-sm tracking-[0.15em] uppercase text-[#F5F7FA]",
    "backdrop-blur-md transition-all duration-500",
    "hover:border-[#D4AF37]/70 hover:bg-white/[0.1]",
    className,
  );

  const inner = (
    <>
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#D4AF37]/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      <span className="relative z-10">{children}</span>
    </>
  );

  if (href) {
    return <MagneticLink href={href} className={classes}>{inner}</MagneticLink>;
  }

  return <MagneticButton className={classes} onClick={onClick}>{inner}</MagneticButton>;
}

function MagneticLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  const { ref, onMouseMove, onMouseLeave, onMouseEnter } = useMagnetic<HTMLAnchorElement>(0.25);
  return (
    <a
      href={href}
      ref={ref}
      className={className}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
    >
      {children}
    </a>
  );
}

function MagneticButton({
  className,
  onClick,
  children,
}: {
  className: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const { ref, onMouseMove, onMouseLeave, onMouseEnter } = useMagnetic<HTMLButtonElement>(0.25);
  return (
    <button
      ref={ref}
      className={className}
      onClick={onClick}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onMouseEnter={onMouseEnter}
    >
      {children}
    </button>
  );
}
