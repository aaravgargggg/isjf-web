export type EventSlug =
  | "meraki"
  | "techvista"
  | "sciencia"
  | "jhankaar-beats"
  | "sollertia"
  | "legacy-quest";

export interface EventPageData {
  slug: EventSlug;
  name: string;
  color: string;
  petalSrc: string;
  tagline: string;
  description: string;
  heroBlurb: string;
  highlights: string[];
}

export const EVENT_PAGES: Record<EventSlug, EventPageData> = {
  meraki: {
    slug: "meraki",
    name: "MERAKI",
    color: "#B88746",
    petalSrc: "/images/petals/meraki.png",
    tagline: "Where soul meets canvas",
    description: "Artistic expression & creative mastery",
    heroBlurb:
      "Meraki celebrates the artist in every student — painting, sculpture, design, and performance art converge in a world of bronze light and flowing creativity.",
    highlights: ["Fine Arts", "Design & Craft", "Live Installations", "Creative Showcases"],
  },
  "legacy-quest": {
    slug: "legacy-quest",
    name: "LEGACY QUEST",
    color: "#79BCEB",
    petalSrc: "/images/petals/legacy-quest.png",
    tagline: "Chart the course of heritage",
    description: "Heritage, history & exploration",
    heroBlurb:
      "Legacy Quest invites explorers to navigate history, culture, and geography — a cinematic journey through knowledge that shapes tomorrow's leaders.",
    highlights: ["Heritage Quiz", "Exploration Challenges", "Cultural Exhibits", "Team Quests"],
  },
  techvista: {
    slug: "techvista",
    name: "TECHVISTA",
    color: "#8248E5",
    petalSrc: "/images/petals/techvista.png",
    tagline: "Engineer the future",
    description: "Innovation, robotics & technology",
    heroBlurb:
      "Techvista is the pulse of innovation — robotics, coding, AI, and digital design ignite in a purple-lit arena of circuits, ideas, and breakthrough thinking.",
    highlights: ["Robotics", "Coding & AI", "Tech Exhibitions", "Innovation Labs"],
  },
  sciencia: {
    slug: "sciencia",
    name: "SCIENCIA",
    color: "#46B7C5",
    petalSrc: "/images/petals/sciencia.png",
    tagline: "Discover. Question. Prove.",
    description: "Science, research & discovery",
    heroBlurb:
      "Sciencia transforms curiosity into discovery — experiments, research presentations, and scientific debate under the teal glow of rational inquiry.",
    highlights: ["Science Exhibits", "Research Presentations", "Lab Demonstrations", "Science Quiz"],
  },
  sollertia: {
    slug: "sollertia",
    name: "SOLLERTIA",
    color: "#A02C2C",
    petalSrc: "/images/petals/sollertia.png",
    tagline: "Excellence in intellect",
    description: "Academic excellence & debate",
    heroBlurb:
      "Sollertia honours academic rigour — debates, symposiums, and scholarly contests framed in crimson prestige and laurels of achievement.",
    highlights: ["Debates", "Symposiums", "Academic Quiz", "Model UN & Oratory"],
  },
  "jhankaar-beats": {
    slug: "jhankaar-beats",
    name: "JHANKAAR BEATS",
    color: "#3E7C56",
    petalSrc: "/images/petals/jhankaar-beats.png",
    tagline: "Feel the rhythm rise",
    description: "Music, rhythm & performance",
    heroBlurb:
      "Jhankaar Beats is the heartbeat of ISJF — music, dance, and rhythm pulse through emerald stages where every performance becomes unforgettable.",
    highlights: ["Band & Vocals", "Dance", "Battle of Bands", "Rhythm Showcases"],
  },
};

export const EVENT_SLUGS = Object.keys(EVENT_PAGES) as EventSlug[];

export function getEventBySlug(slug: string): EventPageData | undefined {
  return EVENT_PAGES[slug as EventSlug];
}
