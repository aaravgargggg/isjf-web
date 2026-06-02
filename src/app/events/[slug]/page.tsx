import { notFound } from "next/navigation";
import type { Metadata } from "next";
import SiteNav from "@/components/layout/SiteNav";
import EventPageContent from "@/components/events/EventPageContent";
import { EVENT_SLUGS, getEventBySlug } from "@/lib/events-data";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return EVENT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) return { title: "Event — ISJF 2026" };
  return {
    title: `${event.name} — ISJF 2026`,
    description: event.heroBlurb,
  };
}

export default async function EventPage({ params }: PageProps) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  return (
    <>
      <SiteNav variant="minimal" />
      <EventPageContent event={event} />
    </>
  );
}
