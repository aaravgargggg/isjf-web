"use client";

import Image from "next/image";
import { ISJF_LOGO_SRC } from "@/lib/petals";
import clsx from "clsx";

interface LogoMarkProps {
  className?: string;
  size: number;
  priority?: boolean;
}

export default function LogoMark({ className, size, priority }: LogoMarkProps) {
  return (
    <div
      className={clsx("relative", className)}
      style={{ width: size, height: size }}
    >
      <Image
        src={ISJF_LOGO_SRC}
        alt="ISJF 2026 — Inter-School Jaipuria Fest"
        fill
        className="object-contain drop-shadow-[0_0_60px_rgba(212,175,55,0.25)]"
        sizes={`${size}px`}
        priority={priority}
      />
    </div>
  );
}
