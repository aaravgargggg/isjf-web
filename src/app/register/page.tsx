import PortalShell from "@/components/portal/PortalShell";
import RegisterForm from "@/components/portal/RegisterForm";

export default function RegisterPage() {
  return (
    <PortalShell
      eyebrow="Registration"
      title="Register your school"
      description="Submit school and principal details first. The principal dashboard collects event coordinators and participant details after login."
    >
      <RegisterForm />
    </PortalShell>
  );
}
