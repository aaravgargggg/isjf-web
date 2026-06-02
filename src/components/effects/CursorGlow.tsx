"use client";

import { useEffect, useRef, useState } from "react";
import { useMousePosition } from "@/hooks/useMousePosition";

interface CursorGlowProps {
  accentColor?: string;
}

export default function CursorGlow({ accentColor = "#D4AF37" }: CursorGlowProps) {
  const glowRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const { x, y } = useMousePosition();
  const [visible, setVisible] = useState(false);
  const [color, setColor] = useState(accentColor);

  useEffect(() => {
    const glow = glowRef.current;
    const dot = dotRef.current;
    if (!glow || !dot) return;

    glow.style.transform = `translate(${x - 200}px, ${y - 200}px)`;
    dot.style.transform = `translate(${x - 4}px, ${y - 4}px)`;
  }, [x, y]);

  useEffect(() => {
    const handleEnter = () => setVisible(true);
    const handleLeave = () => setVisible(false);
    document.addEventListener("mouseenter", handleEnter);
    document.addEventListener("mouseleave", handleLeave);
    setVisible(true);

    const handleHover = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("[data-cursor-color]");
      if (target) {
        setColor(target.getAttribute("data-cursor-color") || accentColor);
      } else {
        setColor(accentColor);
      }
    };
    document.addEventListener("mouseover", handleHover);

    return () => {
      document.removeEventListener("mouseenter", handleEnter);
      document.removeEventListener("mouseleave", handleLeave);
      document.removeEventListener("mouseover", handleHover);
    };
  }, [accentColor]);

  return (
    <>
      <div
        ref={glowRef}
        className="pointer-events-none fixed left-0 top-0 z-[9997] h-[400px] w-[400px] rounded-full opacity-0 transition-opacity duration-500 mix-blend-screen md:opacity-100"
        style={{
          opacity: visible ? 0.15 : 0,
          background: `radial-gradient(circle, ${color}40 0%, transparent 70%)`,
        }}
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className="pointer-events-none fixed left-0 top-0 z-[9999] hidden h-2 w-2 rounded-full md:block"
        style={{
          background: color,
          boxShadow: `0 0 12px ${color}`,
          opacity: visible ? 0.8 : 0,
        }}
        aria-hidden="true"
      />
    </>
  );
}
