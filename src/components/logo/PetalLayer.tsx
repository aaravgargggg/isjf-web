"use client";

import Image from "next/image";
import { LOGO_PETALS, getPetalLayout } from "@/lib/petals";
import clsx from "clsx";

interface PetalLayerProps {
  /** GSAP class prefix, e.g. "preloader-petal" */
  classPrefix: string;
  /** Full emblem size — used to derive petal piece size */
  stageSize: number;
  className?: string;
}

export default function PetalLayer({
  classPrefix,
  stageSize,
  className,
}: PetalLayerProps) {
  const { pieceSize } = getPetalLayout(stageSize);

  return (
    <>
      {LOGO_PETALS.map((petal) => (
        <div
          key={petal.id}
          className={clsx(
            classPrefix,
            "absolute left-1/2 top-1/2 will-change-transform",
            className,
          )}
          style={{
            width: pieceSize,
            height: pieceSize,
            marginLeft: -pieceSize / 2,
            marginTop: -pieceSize / 2,
          }}
          data-cursor-color={petal.color}
        >
          <div className="relative h-full w-full">
            <Image
              src={petal.src}
              alt={petal.name}
              fill
              className="object-contain drop-shadow-[0_0_20px_rgba(0,0,0,0.45)]"
              sizes={`${pieceSize}px`}
              priority
            />
          </div>
        </div>
      ))}
    </>
  );
}
