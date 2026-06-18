"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "./api";
import { buttonClass, Field, inputClass, panelClass } from "./PortalShell";

type RegisterDraft = {
  school: {
    name: string;
    branch: string;
    full_address: string;
    city: string;
    principal_name: string;
    principal_email: string;
  };
};

const initialDraft: RegisterDraft = {
  school: {
    name: "",
    branch: "",
    full_address: "",
    city: "",
    principal_name: "",
    principal_email: "",
  },
};

type RegisterResponse = {
  redirectTo: string;
};

export default function RegisterForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<RegisterDraft>(() => {
    if (typeof window === "undefined") return initialDraft;
    const saved = localStorage.getItem("isjf_school_registration_draft");
    return saved ? JSON.parse(saved) : initialDraft;
  });
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    localStorage.setItem("isjf_school_registration_draft", JSON.stringify(draft));
  }, [draft]);

  function updateSchool(field: keyof RegisterDraft["school"], value: string) {
    setDraft((current) => ({
      ...current,
      school: { ...current.school, [field]: value },
    }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    try {
      const response = await apiFetch<RegisterResponse>("/api/register", {
        method: "POST",
        body: JSON.stringify({ schools: draft.school }),
      });

      localStorage.removeItem("isjf_school_registration_draft");
      setDraft(initialDraft);
      router.push(response.redirectTo);
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={`${panelClass} mx-auto grid max-w-4xl gap-5`} onSubmit={submit}>
      <div>
        <h2 className="font-display text-2xl font-semibold">School and principal details</h2>
        <p className="mt-2 text-sm text-white/60">
          Event coordinators, participant names, and escort details are filled after login from the principal dashboard.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="School name">
          <input className={inputClass} value={draft.school.name} onChange={(e) => updateSchool("name", e.target.value)} required />
        </Field>
        <Field label="Branch">
          <input className={inputClass} value={draft.school.branch} onChange={(e) => updateSchool("branch", e.target.value)} />
        </Field>
        <Field label="City">
          <input className={inputClass} value={draft.school.city} onChange={(e) => updateSchool("city", e.target.value)} required />
        </Field>
        <Field label="Principal name">
          <input className={inputClass} value={draft.school.principal_name} onChange={(e) => updateSchool("principal_name", e.target.value)} required />
        </Field>
        <Field label="Principal email">
          <input className={inputClass} type="email" value={draft.school.principal_email} onChange={(e) => updateSchool("principal_email", e.target.value)} required />
        </Field>
        <Field label="Full address">
          <textarea className={inputClass} rows={3} value={draft.school.full_address} onChange={(e) => updateSchool("full_address", e.target.value)} required />
        </Field>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-5 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-white/60">{status}</p>
        <button className={buttonClass} disabled={submitting} type="submit">
          {submitting ? "Submitting..." : "Register school"}
        </button>
      </div>
    </form>
  );
}
