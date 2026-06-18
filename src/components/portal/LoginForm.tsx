"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiFetch } from "./api";
import { buttonClass, Field, inputClass, panelClass } from "./PortalShell";

type LoginResponse = {
  redirectTo: string;
};

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus("");
    try {
      const response = await apiFetch<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      // Use a full page navigation to ensure server-set auth cookies are sent and middleware sees them
      window.location.assign(response.redirectTo);
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={`${panelClass} mx-auto grid max-w-xl gap-5`} onSubmit={submit}>
      <Field label="Email">
        <input
          className={inputClass}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </Field>
      <Field label="Password">
        <input
          className={inputClass}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </Field>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-white/60">{status}</p>
        <button className={buttonClass} disabled={submitting} type="submit">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </div>
    </form>
  );
}
