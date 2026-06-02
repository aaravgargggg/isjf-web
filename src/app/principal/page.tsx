import PortalShell from "@/components/portal/PortalShell";
import SchoolDashboard from "@/components/portal/SchoolDashboard";

export default function PrincipalPage() {
  return (
    <PortalShell
      eyebrow="Principal dashboard"
      title="School registration overview"
      description="Review all registered events, edit participant details before the deadline, and submit teacher escort details when requested."
    >
      <SchoolDashboard mode="principal" />
    </PortalShell>
  );
}
