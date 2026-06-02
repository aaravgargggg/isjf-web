import AdminDashboard from "@/components/portal/AdminDashboard";
import PortalShell from "@/components/portal/PortalShell";
import { eventName } from "@/components/portal/portal-data";

type PageProps = {
  params: Promise<{ event: string }>;
};

export default async function EventAdminPage({ params }: PageProps) {
  const { event } = await params;

  return (
    <PortalShell
      eyebrow="Event admin"
      title={`${eventName(event)} dashboard`}
      description="Manage your event's schools, coordinator communications, escort requests, results, and exports."
    >
      <AdminDashboard eventSlug={event} />
    </PortalShell>
  );
}
