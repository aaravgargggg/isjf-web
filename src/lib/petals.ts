/**
 * Logo petal layout — clockwise from 12 o'clock, matching the official ISJF emblem.
 */
export const LOGO_PETALS = [
  {
    id: "legacy-quest",
    name: "LEGACY QUEST",
    src: "/images/petals/legacy-quest.png",
    angle: 0,
    color: "#79BCEB",
  },
  {
    id: "techvista",
    name: "TECHVISTA",
    src: "/images/petals/techvista.png",
    angle: 60,
    color: "#8248E5",
  },
  {
    id: "sciencia",
    name: "SCIENCIA",
    src: "/images/petals/sciencia.png",
    angle: 120,
    color: "#46B7C5",
  },
  {
    id: "sollertia",
    name: "SOLLERTIA",
    src: "/images/petals/sollertia.png",
    angle: 180,
    color: "#A02C2C",
  },
  {
    id: "jhankaar-beats",
    name: "JHANKAAR BEATS",
    src: "/images/petals/jhankaar-beats.png",
    angle: 240,
    color: "#3E7C56",
  },
  {
    id: "meraki",
    name: "MERAKI",
    src: "/images/petals/meraki.png",
    angle: 300,
    color: "#B88746",
  },
] as const;

export const ISJF_LOGO_SRC = "/images/isjf-logo.png";

/** Offset from emblem center (0° = 12 o'clock). */
export function petalOffset(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Math.sin(rad) * radius,
    y: -Math.cos(rad) * radius,
  };
}

/** Layout math for a given emblem stage size. */
export function getPetalLayout(stageSize: number) {
  return {
    stageSize,
    /** Each petal shard — sized to match emblem proportions */
    pieceSize: Math.round(stageSize * 0.5),
    /** Far — petals enter from here */
    scatterRadius: stageSize * 1.15,
    /**
     * Hex ring radius — petals stop here (well outside center) so shards
     * align with the official logo before the full emblem crossfades in.
     */
    assemblyRadius: stageSize * 0.31,
  };
}

export function getPetalSlot(petalIndex: number, stageSize: number) {
  const layout = getPetalLayout(stageSize);
  const petal = LOGO_PETALS[petalIndex];
  return {
    scatter: petalOffset(petal.angle, layout.scatterRadius),
    assembly: petalOffset(petal.angle, layout.assemblyRadius),
    layout,
  };
}
