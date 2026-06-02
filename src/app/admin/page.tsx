import AdminDashboard from "@/components/portal/AdminDashboard";
import PortalShell from "@/components/portal/PortalShell";

export default function AdminPage() {
  return (
    <PortalShell
      eyebrow="Main admin"
      title="ISJF command dashboard"
      description="Manage school registrations, assign codes, send emails, request escort details, post results, and export data."
    >
      <AdminDashboard />
    </PortalShell>
  );
}
