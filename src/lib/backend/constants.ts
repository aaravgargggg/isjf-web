export const EVENT_SLUGS = [
  "meraki",
  "techvista",
  "sciencia",
  "legacy-quest",
  "jhankaar-beats",
  "sollertia",
] as const;

export type EventSlug = (typeof EVENT_SLUGS)[number];

export const ROLES = [
  "principal",
  "coordinator",
  "event_admin",
  "main_admin",
] as const;

export type UserRole = (typeof ROLES)[number];

export const ADMIN_ROLES: UserRole[] = ["event_admin", "main_admin"];

export const EVENT_NAMES: Record<EventSlug, string> = {
  meraki: "Meraki",
  techvista: "Techvista",
  sciencia: "Sciencia",
  "legacy-quest": "Legacy Quest",
  "jhankaar-beats": "Jhankaar Beats",
  sollertia: "Sollertia",
};

export const EDIT_DEADLINE =
  process.env.EDIT_DEADLINE_IST ?? "2026-08-15T20:00:00+05:30";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const EMAIL_FROM =
  process.env.RESEND_FROM_EMAIL ?? "ISJF 2026 <noreply@jaipuriafest.smrj.in>";
