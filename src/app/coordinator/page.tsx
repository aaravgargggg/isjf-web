import PortalShell from "@/components/portal/PortalShell";
import SchoolDashboard from "@/components/portal/SchoolDashboard";

export default function CoordinatorPage() {
  return (
    <PortalShell
      eyebrow="Coordinator dashboard"
      title="Event registration workspace"
      description="Manage your assigned event's participants and teacher escort details from one focused view."
    >
      <SchoolDashboard mode="coordinator" />
    </PortalShell>
  );
}
