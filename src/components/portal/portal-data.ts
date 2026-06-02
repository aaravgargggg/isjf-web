export const EVENT_OPTIONS = [
  { slug: "meraki", name: "Meraki" },
  { slug: "techvista", name: "Techvista" },
  { slug: "sciencia", name: "Sciencia" },
  { slug: "legacy-quest", name: "Legacy Quest" },
  { slug: "jhankaar-beats", name: "Jhankaar Beats" },
  { slug: "sollertia", name: "Sollertia" },
] as const;

export type PortalEventSlug = (typeof EVENT_OPTIONS)[number]["slug"];

export type SubEventConfig = {
  event_slug: PortalEventSlug;
  sub_event_key: string;
  sub_event_name: string;
  participant_slots: {
    slot: number;
    label: string;
    class_range: number[];
  }[];
};

export const FALLBACK_CONFIG: SubEventConfig[] = [
  {
    event_slug: "meraki",
    sub_event_key: "debate",
    sub_event_name: "Debate",
    participant_slots: [
      { slot: 1, label: "Speaker 1", class_range: [9, 10, 11, 12] },
      { slot: 2, label: "Speaker 2", class_range: [9, 10, 11, 12] },
    ],
  },
  {
    event_slug: "meraki",
    sub_event_key: "kavita-vachana",
    sub_event_name: "Kavita Vachana",
    participant_slots: [
      { slot: 1, label: "Participant", class_range: [6, 7, 8, 9, 10, 11, 12] },
    ],
  },
];

export function eventName(slug: string) {
  return EVENT_OPTIONS.find((event) => event.slug === slug)?.name ?? slug;
}
