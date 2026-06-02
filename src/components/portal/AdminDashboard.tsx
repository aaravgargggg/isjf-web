"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "./api";
import {
  buttonClass,
  Field,
  ghostButtonClass,
  inputClass,
  panelClass,
} from "./PortalShell";
import { EVENT_OPTIONS, eventName } from "./portal-data";

type AdminDashboardProps = {
  eventSlug?: string;
};

type SchoolSummary = {
  id: string;
  name: string;
  city: string;
  principal_name: string;
  principal_email: string;
  school_code: string | null;
  event_registrations: {
    event_slug: string;
    coordinator_name: string;
    coordinator_email: string;
  }[];
};

type Notification = {
  id: string;
  event_slug: string;
  record_type: string;
  field_changed: string;
  old_value: string | null;
  new_value: string | null;
  seen_by_admin: boolean;
  edited_at: string;
  schools?: { name: string } | null;
};

type ResultDraft = {
  event_slug: string;
  position: number;
  school_name: string;
  team_name: string;
};

export default function AdminDashboard({ eventSlug }: AdminDashboardProps) {
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);
  const [schoolDetail, setSchoolDetail] = useState<unknown>(null);
  const [schoolCode, setSchoolCode] = useState("");
  const [emailDraft, setEmailDraft] = useState({
    recipientType: eventSlug ? `event_coordinators:${eventSlug}` : "all_principals",
    subject: "",
    body: "",
  });
  const [resultDraft, setResultDraft] = useState<ResultDraft>({
    event_slug: eventSlug ?? "meraki",
    position: 1,
    school_name: "",
    team_name: "",
  });
  const [status, setStatus] = useState("");

  const visibleEvents = useMemo(
    () => EVENT_OPTIONS.filter((event) => !eventSlug || event.slug === eventSlug),
    [eventSlug],
  );

  async function load(showLoading = false) {
    if (showLoading) setStatus("Loading admin data...");
    try {
      const [schoolsBody, notificationsBody] = await Promise.all([
        apiFetch<{ schools: SchoolSummary[] }>("/api/admin/schools"),
        apiFetch<{ notifications: Notification[] }>("/api/admin/notifications"),
      ]);
      setSchools(schoolsBody.schools);
      setNotifications(notificationsBody.notifications);
      setStatus("");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [schoolsBody, notificationsBody] = await Promise.all([
          apiFetch<{ schools: SchoolSummary[] }>("/api/admin/schools"),
          apiFetch<{ notifications: Notification[] }>("/api/admin/notifications"),
        ]);
        if (!active) return;
        setSchools(schoolsBody.schools);
        setNotifications(notificationsBody.notifications);
        setStatus("");
      } catch (error) {
        if (active) setStatus((error as Error).message);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function openSchool(id: string) {
    setSelectedSchoolId(id);
    setStatus("Loading school...");
    try {
      const body = await apiFetch<{ school: unknown }>(`/api/admin/schools/${id}`);
      setSchoolDetail(body.school);
      setStatus("");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function assignCode() {
    if (!selectedSchoolId) return;
    setStatus("Assigning code...");
    try {
      await apiFetch("/api/admin/school-code", {
        method: "POST",
        body: JSON.stringify({ schoolId: selectedSchoolId, code: schoolCode }),
      });
      setSchoolCode("");
      await load();
      await openSchool(selectedSchoolId);
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function requestEscort(slug: string) {
    setStatus(`Requesting escorts for ${eventName(slug)}...`);
    try {
      await apiFetch("/api/admin/escort-request", {
        method: "POST",
        body: JSON.stringify({ eventSlug: slug }),
      });
      setStatus("Escort request sent.");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function sendCustomEmail() {
    setStatus("Sending email...");
    try {
      await apiFetch("/api/admin/email/custom", {
        method: "POST",
        body: JSON.stringify(emailDraft),
      });
      setEmailDraft((current) => ({ ...current, subject: "", body: "" }));
      setStatus("Email sent.");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function postResult() {
    setStatus("Posting result...");
    try {
      await apiFetch("/api/results", {
        method: "POST",
        body: JSON.stringify(resultDraft),
      });
      setStatus("Result saved.");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function markSeen(id: string) {
    await apiFetch(`/api/admin/notifications/${id}`, { method: "PATCH", body: "{}" });
    await load();
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="grid gap-5">
        <section className={`${panelClass} grid gap-4 md:grid-cols-4`}>
          <Metric label="Schools" value={String(schools.length)} />
          <Metric label="Events visible" value={String(visibleEvents.length)} />
          <Metric label="Unread edits" value={String(notifications.filter((n) => !n.seen_by_admin).length)} />
          <Metric label="Scope" value={eventSlug ? eventName(eventSlug) : "Main admin"} />
        </section>

        {status ? <p className="text-sm text-[#D4AF37]">{status}</p> : null}

        <section className={panelClass}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="font-display text-2xl font-semibold">Schools</h2>
            <a
              className={ghostButtonClass}
              href={`/api/admin/export${eventSlug ? `?event=${eventSlug}` : ""}`}
            >
              Export Excel
            </a>
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.16em] text-white/45">
                <tr>
                  <th className="px-3 py-3">School</th>
                  <th className="px-3 py-3">City</th>
                  <th className="px-3 py-3">Principal</th>
                  <th className="px-3 py-3">Code</th>
                  <th className="px-3 py-3">Events</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {schools.map((school) => (
                  <tr key={school.id} className="border-t border-white/[0.06]">
                    <td className="px-3 py-3 font-semibold">{school.name}</td>
                    <td className="px-3 py-3">{school.city}</td>
                    <td className="px-3 py-3">{school.principal_name}</td>
                    <td className="px-3 py-3">{school.school_code ?? "Pending"}</td>
                    <td className="px-3 py-3">
                      {school.event_registrations.map((event) => eventName(event.event_slug)).join(", ")}
                    </td>
                    <td className="px-3 py-3">
                      <button className={ghostButtonClass} onClick={() => openSchool(school.id)} type="button">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={panelClass}>
          <h2 className="font-display text-2xl font-semibold">Event operations</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visibleEvents.map((event) => (
              <div key={event.slug} className="rounded-[8px] border border-white/[0.08] bg-black/20 p-4">
                <h3 className="font-semibold">{event.name}</h3>
                <button className={`${ghostButtonClass} mt-4 w-full`} onClick={() => requestEscort(event.slug)} type="button">
                  Request escort details
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className={panelClass}>
          <h2 className="font-display text-2xl font-semibold">Post result</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <Field label="Event">
              <select className={inputClass} value={resultDraft.event_slug} onChange={(e) => setResultDraft((current) => ({ ...current, event_slug: e.target.value }))}>
                {visibleEvents.map((event) => (
                  <option key={event.slug} value={event.slug}>{event.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Position">
              <select className={inputClass} value={resultDraft.position} onChange={(e) => setResultDraft((current) => ({ ...current, position: Number(e.target.value) }))}>
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </Field>
            <Field label="School name">
              <input className={inputClass} value={resultDraft.school_name} onChange={(e) => setResultDraft((current) => ({ ...current, school_name: e.target.value }))} />
            </Field>
            <Field label="Team name">
              <input className={inputClass} value={resultDraft.team_name} onChange={(e) => setResultDraft((current) => ({ ...current, team_name: e.target.value }))} />
            </Field>
          </div>
          <button className={`${buttonClass} mt-4`} onClick={postResult} type="button">Save result</button>
        </section>
      </div>

      <aside className="grid content-start gap-5">
        <section className={panelClass}>
          <h2 className="font-display text-xl font-semibold">Selected school</h2>
          {selectedSchoolId ? (
            <div className="mt-4 grid gap-3">
              <Field label="School code">
                <input className={inputClass} value={schoolCode} onChange={(e) => setSchoolCode(e.target.value)} />
              </Field>
              <button className={buttonClass} onClick={assignCode} type="button">Assign and email code</button>
              <pre className="max-h-80 overflow-auto rounded-[8px] bg-black/30 p-3 text-xs text-white/60">
                {JSON.stringify(schoolDetail, null, 2)}
              </pre>
            </div>
          ) : (
            <p className="mt-3 text-sm text-white/55">Select a school to inspect full registration data.</p>
          )}
        </section>

        <section className={panelClass}>
          <h2 className="font-display text-xl font-semibold">Custom email</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Recipients">
              <select
                className={inputClass}
                value={emailDraft.recipientType}
                onChange={(e) => setEmailDraft((current) => ({ ...current, recipientType: e.target.value }))}
              >
                {!eventSlug ? <option value="all_principals">All principals</option> : null}
                {visibleEvents.map((event) => (
                  <option key={event.slug} value={`event_coordinators:${event.slug}`}>
                    {event.name} coordinators
                  </option>
                ))}
                {!eventSlug ? <option value="all">Everyone</option> : null}
              </select>
            </Field>
            <Field label="Subject">
              <input className={inputClass} value={emailDraft.subject} onChange={(e) => setEmailDraft((current) => ({ ...current, subject: e.target.value }))} />
            </Field>
            <Field label="Body">
              <textarea className={inputClass} rows={5} value={emailDraft.body} onChange={(e) => setEmailDraft((current) => ({ ...current, body: e.target.value }))} />
            </Field>
            <button className={buttonClass} onClick={sendCustomEmail} type="button">Send email</button>
          </div>
        </section>

        <section className={panelClass}>
          <h2 className="font-display text-xl font-semibold">Edit notifications</h2>
          <div className="mt-4 grid gap-3">
            {notifications.slice(0, 8).map((notification) => (
              <div key={notification.id} className="rounded-[8px] border border-white/[0.08] bg-black/20 p-3">
                <p className="text-sm font-semibold">
                  {notification.schools?.name ?? "School"} | {eventName(notification.event_slug)}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  {notification.record_type}.{notification.field_changed}: {notification.old_value ?? "-"} to {notification.new_value ?? "-"}
                </p>
                {!notification.seen_by_admin ? (
                  <button className={`${ghostButtonClass} mt-3 min-h-9 px-3 py-1 text-xs`} onClick={() => markSeen(notification.id)} type="button">
                    Mark seen
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.18em] text-white/45">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}
