import LoginForm from "@/components/portal/LoginForm";
import PortalShell from "@/components/portal/PortalShell";

export default function LoginPage() {
  return (
    <PortalShell
      eyebrow="Dashboard access"
      title="Sign in to ISJF"
      description="Use the credentials sent after registration or the admin credentials seeded in Supabase."
    >
      <LoginForm />
    </PortalShell>
  );
}
