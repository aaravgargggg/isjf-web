import Link from "next/link";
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

      <div className="mt-8 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-medium text-primary hover:underline"
        >
          Click here to log in
        </Link>
      </div>
    </PortalShell>
  );
}