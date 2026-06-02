export const COLORS = {
  bgPrimary: "#08090D",
  bgSecondary: "#101826",
  glass: "rgba(255,255,255,0.06)",
  textPrimary: "#F5F7FA",
  textSecondary: "rgba(245,247,250,0.72)",
  gold: "#D4AF37",
} as const;

/** Homepage event cards — order matches hex orbit (12 o'clock → clockwise) */
export const EVENTS = [
  {
    id: "legacy-quest",
    name: "LEGACY QUEST",
    color: "#79BCEB",
    petalSrc: "/images/petals/legacy-quest.png",
    description: "Heritage, history & exploration",
    href: "/events/legacy-quest",
    position: { x: 50, y: 12 },
    delay: 0,
  },
  {
    id: "techvista",
    name: "TECHVISTA",
    color: "#8248E5",
    petalSrc: "/images/petals/techvista.png",
    description: "Innovation, robotics & technology",
    href: "/events/techvista",
    position: { x: 82, y: 28 },
    delay: 0.15,
  },
  {
    id: "sciencia",
    name: "SCIENCIA",
    color: "#46B7C5",
    petalSrc: "/images/petals/sciencia.png",
    description: "Science, research & discovery",
    href: "/events/sciencia",
    position: { x: 82, y: 72 },
    delay: 0.3,
  },
  {
    id: "sollertia",
    name: "SOLLERTIA",
    color: "#A02C2C",
    petalSrc: "/images/petals/sollertia.png",
    description: "Academic excellence & debate",
    href: "/events/sollertia",
    position: { x: 50, y: 88 },
    delay: 0.45,
  },
  {
    id: "jhankaar-beats",
    name: "JHANKAAR BEATS",
    color: "#3E7C56",
    petalSrc: "/images/petals/jhankaar-beats.png",
    description: "Music, rhythm & performance",
    href: "/events/jhankaar-beats",
    position: { x: 18, y: 72 },
    delay: 0.6,
  },
  {
    id: "meraki",
    name: "MERAKI",
    color: "#B88746",
    petalSrc: "/images/petals/meraki.png",
    description: "Artistic expression & creative mastery",
    href: "/events/meraki",
    position: { x: 18, y: 28 },
    delay: 0.75,
  },
] as const;

export const PETAL_COLORS = EVENTS.map((e) => e.color);

export const EVENT_DATE = new Date("2026-08-18T09:00:00+05:30");

export const STATS = [
  { label: "Participating Schools", value: 40, suffix: "+" },
  { label: "Event Categories", value: 6, suffix: "" },
  { label: "Days of Excellence", value: 3, suffix: "" },
  { label: "Years of Legacy", value: 15, suffix: "+" },
];

export const TIMELINE = [
  { year: "2011", title: "The Beginning", desc: "ISJF launches as Jaipuria's flagship inter-school fest." },
  { year: "2016", title: "Expanding Horizons", desc: "Six distinct event worlds emerge, each with its own identity." },
  { year: "2020", title: "Resilience", desc: "The fest adapts and continues celebrating talent against all odds." },
  { year: "2026", title: "A New Chapter", desc: "ISJF returns grander — a cinematic celebration of legacy." },
];
