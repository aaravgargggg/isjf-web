"use client";

import { useEffect, useRef } from "react";
import { useMousePosition } from "@/hooks/useMousePosition";
import { LOGO_PETALS } from "@/lib/petals";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotSpeed: number;
  opacity: number;
  layer: number;
  petalIndex: number;
}

interface PetalParticlesProps {
  count?: number;
  className?: string;
}

export default function PetalParticles({
  count = 40,
  className = "",
}: PetalParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const mouse = useMousePosition();
  const mouseRef = useRef(mouse);

  useEffect(() => {
    mouseRef.current = mouse;
  }, [mouse]);

  useEffect(() => {
    imagesRef.current = LOGO_PETALS.map((petal) => {
      const img = new Image();
      img.src = petal.src;
      return img;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    particlesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 7 + 8,
      speedX: (Math.random() - 0.5) * 0.28,
      speedY: (Math.random() - 0.5) * 0.18 - 0.08,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.008,
      opacity: Math.random() * 0.35 + 0.12,
      layer: Math.random(),
      petalIndex: Math.floor(Math.random() * LOGO_PETALS.length),
    }));

    let frame: number;

    const drawPetalImage = (p: Particle) => {
      const img = imagesRef.current[p.petalIndex];
      if (!img?.complete || img.naturalWidth === 0) return;

      const s = p.size;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.drawImage(img, -s / 2, -s / 2, s, s);
      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const { x: mx, y: my } = mouseRef.current;

      particlesRef.current.forEach((p) => {
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120 && dist > 0) {
          const force = (120 - dist) / 120;
          p.x += (dx / dist) * force * 1.5;
          p.y += (dy / dist) * force * 1.5;
        }

        p.x += p.speedX * (0.5 + p.layer);
        p.y += p.speedY * (0.5 + p.layer);
        p.rotation += p.rotSpeed;

        if (p.x < -24) p.x = canvas.width + 24;
        if (p.x > canvas.width + 24) p.x = -24;
        if (p.y < -24) p.y = canvas.height + 24;
        if (p.y > canvas.height + 24) p.y = -24;

        drawPetalImage(p);
      });

      frame = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 z-[2] ${className}`}
      aria-hidden="true"
    />
  );
}
