import { gsap } from "@/lib/gsap";
import { LOGO_PETALS, getPetalLayout, getPetalSlot } from "@/lib/petals";

export const PETAL_STAGE_SIZE = {
  preloader: 300,
  assembly: 340,
  footer: 220,
} as const;

/** Set initial scattered state (far from emblem). */
export function setPetalsScattered(
  selector: string,
  stageSize: number,
  opacity = 0,
) {
  LOGO_PETALS.forEach((_, i) => {
    const { scatter } = getPetalSlot(i, stageSize);
    gsap.set(`${selector}:nth-child(${i + 1})`, {
      x: scatter.x,
      y: scatter.y,
      opacity,
      scale: opacity > 0 ? 1 : 0.3,
      rotation: LOGO_PETALS[i].angle * 0.1,
    });
  });
}

/** Petals fly in along their axis and lock at hex slots — never the center. */
export function animatePetalsToSlots(
  tl: gsap.core.Timeline,
  petalSelector: string,
  stageSize: number,
  position: gsap.Position = 0,
) {
  LOGO_PETALS.forEach((petal, i) => {
    const { scatter, assembly } = getPetalSlot(i, stageSize);
    tl.fromTo(
      `${petalSelector}:nth-child(${i + 1})`,
      {
        x: scatter.x,
        y: scatter.y,
        rotation: petal.angle * 0.15,
        opacity: 0,
        scale: 0.35,
      },
      {
        x: assembly.x,
        y: assembly.y,
        rotation: 0,
        opacity: 1,
        scale: 1,
        duration: 2.2,
        ease: "power4.inOut",
      },
      position,
    );
  });
}

/** Full emblem crossfades in once petals are in place. */
export function animateLogoReveal(
  tl: gsap.core.Timeline,
  petalSelector: string,
  logoSelector: string,
  position: gsap.Position,
) {
  tl.fromTo(
    logoSelector,
    { opacity: 0, scale: 0.96, filter: "blur(4px)" },
    { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.85, ease: "power3.out" },
    position,
  );
  tl.to(
    petalSelector,
    { opacity: 0, duration: 0.35, ease: "power2.in" },
    "<+=0.15",
  );
}

/** Scroll-scrubbed: scatter → hex slots → logo. */
export function scrubPetalsAssembly(
  tl: gsap.core.Timeline,
  petalSelector: string,
  logoSelector: string,
  stageSize: number,
) {
  LOGO_PETALS.forEach((petal, i) => {
    const { scatter, assembly } = getPetalSlot(i, stageSize);
    tl.fromTo(
      `${petalSelector}:nth-child(${i + 1})`,
      {
        x: scatter.x,
        y: scatter.y,
        rotation: petal.angle * 0.12,
        opacity: 0.35,
        scale: 0.5,
      },
      {
        x: assembly.x,
        y: assembly.y,
        rotation: 0,
        opacity: 1,
        scale: 1,
        ease: "none",
      },
      0,
    );
  });

  tl.fromTo(
    logoSelector,
    { opacity: 0, scale: 0.94 },
    { opacity: 1, scale: 1, ease: "none" },
    0.68,
  );
  tl.to(petalSelector, { opacity: 0, ease: "none" }, 0.8);
}
