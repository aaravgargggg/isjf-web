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
import {
  EVENT_OPTIONS,
  FALLBACK_CONFIG,
  type PortalEventSlug,
  type SubEventConfig,
  eventName,
} from "./portal-data";

// ============================================================================
// TYPES
// ============================================================================

type Participant = {
  id: string;
  slot_index: number;
  participant_name: string;
  class: string;
  section: string | null;
};

type DraftParticipant = {
  slot_index: number;
  participant_name: string;
  class: string;
};

type Entry = {
  id: string;
  sub_event_key: string;
  participants: Participant[];
};

type Registration = {
  id: string;
  event_slug: string;
  coordinator_name: string;
  coordinator_email: string;
  coordinator_phone: string;
  sub_event_entries: Entry[];
};

type Escort = {
  id: string;
  event_slug: string;
  escort_name: string | null;
  escort_phone: string | null;
  escort_email: string | null;
  form_unlocked: boolean;
};

type SchoolData = {
  id: string;
  name: string;
  branch: string | null;
  city: string;
  school_code: string | null;
  event_registrations: Registration[];
  teacher_escorts: Escort[];
};

type EventFormDraft = {
  coordinator: {
    name: string;
    phone: string;
    email: string;
  };
  subEvents: Record<string, DraftParticipant[]>;
};

// ============================================================================
// MAIN DASHBOARD COMPONENT
// ============================================================================

export default function SchoolDashboard({ mode }: { mode: "principal" | "coordinator" }) {
  const [school, setSchool] = useState<SchoolData | null>(null);
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Record<string, Participant>>({});
  const [escortDrafts, setEscortDrafts] = useState<Record<string, Escort>>({});
  const [config, setConfig] = useState<SubEventConfig[]>(FALLBACK_CONFIG);

  async function load(showLoading = false) {
    if (showLoading) setStatus("Loading dashboard...");
    try {
      const body = await apiFetch<{ school: SchoolData }>("/api/dashboard/school");
      setSchool(body.school);
      setEscortDrafts(
        Object.fromEntries(body.school.teacher_escorts.map((escort) => [escort.id, escort])),
      );
      setStatus("");
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [schoolBody, configResponse] = await Promise.all([
          apiFetch<{ school: SchoolData }>("/api/dashboard/school"),
          fetch("/api/sub-event-config").then((response) => response.json()).catch(() => null),
        ]);
        if (!active) return;
        setSchool(schoolBody.school);
        setEscortDrafts(
          Object.fromEntries(schoolBody.school.teacher_escorts.map((escort) => [escort.id, escort])),
        );
        if (configResponse?.config?.length) setConfig(configResponse.config);
        setStatus("");
      } catch (error) {
        if (active) setStatus((error as Error).message);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function saveParticipant(id: string) {
    const draft = editing[id];
    if (!draft) return;
    setStatus("Saving participant...");
    try {
      await apiFetch(`/api/participants/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          participant_name: draft.participant_name,
          class: draft.class,
          section: draft.section ?? "",
        }),
      });
      setEditing((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      await load();
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  async function saveEscort(id: string) {
    const draft = escortDrafts[id];
    if (!draft) return;
    setStatus("Saving escort...");
    try {
      await apiFetch(`/api/escorts/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          escort_name: draft.escort_name ?? "",
          escort_phone: draft.escort_phone ?? "",
          escort_email: draft.escort_email ?? "",
        }),
      });
      await load();
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  if (!school) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#D4AF37]/20 border-t-[#D4AF37]"></div>
          <p className="text-sm text-white/60">{status || "Loading dashboard..."}</p>
        </div>
      </div>
    );
  }

  if (mode === "principal") {
    return (
      <PrincipalDashboard
        school={school}
        config={config}
        editing={editing}
        escortDrafts={escortDrafts}
        status={status}
        onSaveParticipant={saveParticipant}
        onSaveEscort={saveEscort}
        onEditParticipant={(id, participant) =>
          setEditing((current) => ({ ...current, [id]: participant }))
        }
        onCancelEdit={(id) =>
          setEditing((current) => {
            const next = { ...current };
            delete next[id];
            return next;
          })
        }
        onUpdateEscort={(id, escort) =>
          setEscortDrafts((current) => ({ ...current, [id]: escort }))
        }
        onReload={load}
      />
    );
  }

  return (
    <CoordinatorDashboard
      school={school}
      config={config}
      editing={editing}
      escortDrafts={escortDrafts}
      status={status}
      onSaveParticipant={saveParticipant}
      onSaveEscort={saveEscort}
      onEditParticipant={(id, participant) =>
        setEditing((current) => ({ ...current, [id]: participant }))
      }
      onCancelEdit={(id) =>
        setEditing((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        })
      }
      onUpdateEscort={(id, escort) =>
        setEscortDrafts((current) => ({ ...current, [id]: escort }))
      }
      onReload={load}
    />
  );
}

// ============================================================================
// PRINCIPAL DASHBOARD
// ============================================================================

function PrincipalDashboard({
  school,
  config,
  editing,
  escortDrafts,
  status,
  onSaveParticipant,
  onSaveEscort,
  onEditParticipant,
  onCancelEdit,
  onUpdateEscort,
  onReload,
}: {
  school: SchoolData;
  config: SubEventConfig[];
  editing: Record<string, Participant>;
  escortDrafts: Record<string, Escort>;
  status: string;
  onSaveParticipant: (id: string) => Promise<void>;
  onSaveEscort: (id: string) => Promise<void>;
  onEditParticipant: (id: string, participant: Participant) => void;
  onCancelEdit: (id: string) => void;
  onUpdateEscort: (id: string, escort: Escort) => void;
  onReload: () => Promise<void>;
}) {
  const [expandedEvent, setExpandedEvent] = useState<string | null>(null);

  const completionStats = useMemo(() => {
    const events = school.event_registrations.length;
    const participants = school.event_registrations.reduce(
      (acc, reg) => acc + reg.sub_event_entries.reduce((s, e) => s + e.participants.length, 0),
      0,
    );
    const escortsFilled = school.teacher_escorts.filter(
      (e) => e.escort_name && e.escort_email && e.escort_phone,
    ).length;
    return { events, participants, escortsFilled, totalEscorts: school.teacher_escorts.length };
  }, [school]);

  return (
    <div className="space-y-8 pb-96 min-h-screen">
      {/* Hero Overview */}
      <DashboardHero school={school} stats={completionStats} status={status} />

      {/* Analytics Cards */}
      <AnalyticsGrid stats={completionStats} />

      {/* Event Setup Section */}
      <PrincipalEventSetup config={config} registrations={school.event_registrations} onSaved={onReload} />

      {/* Events & Registrations */}
      <div className="space-y-4">
        {school.event_registrations.map((registration) => {
          const escort = school.teacher_escorts.find((item) => item.event_slug === registration.event_slug);
          const escortDraft = escort ? escortDrafts[escort.id] : undefined;
          const isExpanded = expandedEvent === registration.id;

          return (
            <EventCard
              key={registration.id}
              registration={registration}
              escort={escort}
              escortDraft={escortDraft}
              config={config}
              editing={editing}
              isExpanded={isExpanded}
              onToggleExpand={() => setExpandedEvent(isExpanded ? null : registration.id)}
              onEditParticipant={onEditParticipant}
              onCancelEdit={onCancelEdit}
              onSaveParticipant={onSaveParticipant}
              onUpdateEscort={onUpdateEscort}
              onSaveEscort={onSaveEscort}
            />
          );
        })}
      </div>

      {/* Completion Center */}
      <CompletionChecklist school={school} stats={completionStats} />
    </div>
  );
}

// ============================================================================
// COORDINATOR DASHBOARD
// ============================================================================

function CoordinatorDashboard({
  school,
  config,
  editing,
  escortDrafts,
  status,
  onSaveParticipant,
  onSaveEscort,
  onEditParticipant,
  onCancelEdit,
  onUpdateEscort,
  onReload,
}: {
  school: SchoolData;
  config: SubEventConfig[];
  editing: Record<string, Participant>;
  escortDrafts: Record<string, Escort>;
  status: string;
  onSaveParticipant: (id: string) => Promise<void>;
  onSaveEscort: (id: string) => Promise<void>;
  onEditParticipant: (id: string, participant: Participant) => void;
  onCancelEdit: (id: string) => void;
  onUpdateEscort: (id: string, escort: Escort) => void;
  onReload: () => Promise<void>;
}) {
  const primaryEvent = school.event_registrations[0];

  if (!primaryEvent) {
    return (
      <div className="rounded-lg border border-white/8 bg-white/4 p-8 text-center backdrop-blur-xl">
        <p className="text-white/60">No events assigned</p>
      </div>
    );
  }

  const escort = school.teacher_escorts.find((item) => item.event_slug === primaryEvent.event_slug);
  const escortDraft = escort ? escortDrafts[escort.id] : undefined;

  return (
    <div className="space-y-8 pb-96 min-h-screen">
      {/* Coordinator Header */}
      <CoordinatorHeader event={primaryEvent} school={school} status={status} />

      {/* Event Progress */}
      <CoordinatorProgressCards registration={primaryEvent} escort={escort} />

      {/* Event Registration */}
      <EventCard
        registration={primaryEvent}
        escort={escort}
        escortDraft={escortDraft}
        config={config}
        editing={editing}
        isExpanded={true}
        onToggleExpand={() => {}}
        onEditParticipant={onEditParticipant}
        onCancelEdit={onCancelEdit}
        onSaveParticipant={onSaveParticipant}
        onUpdateEscort={onUpdateEscort}
        onSaveEscort={onSaveEscort}
      />
    </div>
  );
}

// ============================================================================
// PREMIUM COMPONENTS
// ============================================================================

function DashboardHero({
  school,
  stats,
  status,
}: {
  school: SchoolData;
  stats: { events: number; participants: number; escortsFilled: number; totalEscorts: number };
  status: string;
}) {
  return (
    <div className="rounded-xl border border-[#D4AF37]/20 bg-linear-to-br from-[#D4AF37]/10 to-[#D4AF37]/5 p-8 backdrop-blur-md">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold text-white md:text-5xl">{school.name}</h1>
          <p className="mt-2 text-white/60">{school.city}</p>
          {school.school_code && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2">
              <span className="text-xs uppercase tracking-wider text-[#D4AF37]">School Code:</span>
              <span className="font-semibold text-white">{school.school_code}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-8">
          <div className="text-right">
            <p className="text-4xl font-bold text-[#D4AF37]">
              {Math.round(
                ((stats.events + stats.participants + stats.escortsFilled) /
                  (stats.events + stats.participants + stats.totalEscorts + 1)) *
                  100,
              )}
              %
            </p>
            <p className="text-xs uppercase tracking-wider text-white/60">Complete</p>
          </div>
        </div>
      </div>

      {status && (
        <div className="mt-4 rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2 text-sm text-[#D4AF37]">
          {status}
        </div>
      )}
    </div>
  );
}

function AnalyticsGrid({
  stats,
}: {
  stats: { events: number; participants: number; escortsFilled: number; totalEscorts: number };
}) {
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {[
        { label: "Events Selected", value: stats.events, icon: "📅" },
        { label: "Participants", value: stats.participants, icon: "👥" },
        { label: "Escorts Completed", value: stats.escortsFilled, icon: "✓" },
        { label: "Total Progress", value: `${stats.events + stats.participants}`, icon: "🎯" },
      ].map((metric, i) => (
        <div
          key={i}
          className="group rounded-lg border border-white/8 bg-white/4 p-6 backdrop-blur-xl transition hover:border-[#D4AF37]/30 hover:bg-white/6"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-white/60">{metric.label}</p>
              <p className="mt-2 text-3xl font-bold text-white">{metric.value}</p>
            </div>
            <span className="text-2xl">{metric.icon}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CoordinatorHeader({
  event,
  school,
  status,
}: {
  event: Registration;
  school: SchoolData;
  status: string;
}) {
  return (
    <div className="rounded-xl border border-[#D4AF37]/20 bg-linear-to-br from-[#D4AF37]/10 to-[#D4AF37]/5 p-8 backdrop-blur-md">
      <div className="flex flex-col gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#D4AF37]">Coordinator Dashboard</p>
          <h1 className="mt-1 font-display text-4xl font-bold text-white">{eventName(event.event_slug)}</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-white/60">Coordinator</p>
            <p className="mt-1 font-semibold text-white">{event.coordinator_name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/60">School</p>
            <p className="mt-1 font-semibold text-white">{school.name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-white/60">Email</p>
            <p className="mt-1 font-semibold text-white">{event.coordinator_email}</p>
          </div>
        </div>
      </div>
      {status && (
        <div className="mt-4 rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-2 text-sm text-[#D4AF37]">
          {status}
        </div>
      )}
    </div>
  );
}

function CoordinatorProgressCards({
  registration,
  escort,
}: {
  registration: Registration;
  escort: Escort | undefined;
}) {
  const subEventCount = registration.sub_event_entries.length;
  const participantCount = registration.sub_event_entries.reduce((s, e) => s + e.participants.length, 0);
  const escortStatus = escort
    ? escort.escort_name && escort.escort_email && escort.escort_phone
      ? "Submitted"
      : "Pending"
    : "Locked";

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {[
        { label: "Sub-Events", value: subEventCount, status: "selected" },
        { label: "Participants", value: participantCount, status: "registered" },
        { label: "Escort Status", value: escortStatus, status: escort?.form_unlocked ? "active" : "locked" },
      ].map((item, i) => (
        <div
          key={i}
          className="rounded-lg border border-white/8 bg-white/4 p-6 backdrop-blur-xl"
        >
          <p className="text-xs uppercase tracking-wider text-white/60">{item.label}</p>
          <p className="mt-2 text-2xl font-bold text-white">{item.value}</p>
          <div className="mt-3 inline-flex rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs text-[#D4AF37]">
            {item.status}
          </div>
        </div>
      ))}
    </div>
  );
}

function EventCard({
  registration,
  escort,
  escortDraft,
  config,
  editing,
  isExpanded,
  onToggleExpand,
  onEditParticipant,
  onCancelEdit,
  onSaveParticipant,
  onUpdateEscort,
  onSaveEscort,
}: {
  registration: Registration;
  escort: Escort | undefined;
  escortDraft: Escort | undefined;
  config: SubEventConfig[];
  editing: Record<string, Participant>;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEditParticipant: (id: string, participant: Participant) => void;
  onCancelEdit: (id: string) => void;
  onSaveParticipant: (id: string) => Promise<void>;
  onUpdateEscort: (id: string, escort: Escort) => void;
  onSaveEscort: (id: string) => Promise<void>;
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/4 backdrop-blur-xl transition hover:border-[#D4AF37]/20">
      <div
        className="flex cursor-pointer items-center justify-between border-b border-white/8 px-8 py-6 transition hover:bg-white/2"
        onClick={onToggleExpand}
      >
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">{eventName(registration.event_slug)}</h2>
          <p className="mt-1 text-sm text-white/60">
            {registration.coordinator_name} • {registration.coordinator_email}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-4xl text-[#D4AF37]/40">{isExpanded ? "−" : "+"}</span>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-6 px-8 py-6">
          {/* Sub-Events Section */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Sub-Events & Participants</h3>
            {registration.sub_event_entries.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-white/8 bg-black/30 p-4">
                <h4 className="mb-4 font-semibold text-white">{entry.sub_event_key}</h4>
                <div className="space-y-3">
                  {entry.participants.map((participant) => {
                    const isDraft = editing[participant.id];
                    return (
                      <div
                        key={participant.id}
                        className="flex items-end gap-3 rounded-lg bg-black/40 p-3 transition hover:bg-black/60"
                      >
                        {isDraft ? (
                          <>
                            <div className="flex-1">
                              <label className="block text-xs uppercase tracking-wider text-white/60">Name</label>
                              <input
                                className={inputClass}
                                value={isDraft.participant_name}
                                onChange={(e) =>
                                  onEditParticipant(participant.id, {
                                    ...isDraft,
                                    participant_name: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="w-32">
                              <label className="block text-xs uppercase tracking-wider text-white/60">Class</label>
                              <input
                                className={inputClass}
                                value={isDraft.class}
                                onChange={(e) =>
                                  onEditParticipant(participant.id, { ...isDraft, class: e.target.value })
                                }
                              />
                            </div>
                            <div className="w-28">
                              <label className="block text-xs uppercase tracking-wider text-white/60">Section</label>
                              <input
                                className={inputClass}
                                value={isDraft.section ?? ""}
                                onChange={(e) =>
                                  onEditParticipant(participant.id, { ...isDraft, section: e.target.value })
                                }
                              />
                            </div>
                            <div className="flex gap-2">
                              <button
                                className={`${buttonClass} h-11 px-3 py-2 text-xs`}
                                onClick={() => onSaveParticipant(participant.id)}
                              >
                                Save
                              </button>
                              <button
                                className={`${ghostButtonClass} h-11 px-3 py-2 text-xs`}
                                onClick={() => onCancelEdit(participant.id)}
                              >
                                Cancel
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-white">{participant.participant_name}</p>
                              <p className="text-xs text-white/60">Class {participant.class}</p>
                            </div>
                            {participant.section && (
                              <p className="text-xs text-white/60">Sec: {participant.section}</p>
                            )}
                            <button
                              className={`${ghostButtonClass} h-9 px-3 text-xs`}
                              onClick={() => onEditParticipant(participant.id, participant)}
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Escort Section */}
          {escort?.form_unlocked && escortDraft && (
            <div className="rounded-lg border border-[#D4AF37]/20 bg-[#D4AF37]/10 p-6">
              <h3 className="mb-4 font-semibold text-white">Teacher Escort Details</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <Field label="Escort Name">
                  <input
                    className={inputClass}
                    value={escortDraft.escort_name ?? ""}
                    onChange={(e) => onUpdateEscort(escort.id, { ...escortDraft, escort_name: e.target.value })}
                  />
                </Field>
                <Field label="Escort Phone">
                  <input
                    className={inputClass}
                    value={escortDraft.escort_phone ?? ""}
                    onChange={(e) => onUpdateEscort(escort.id, { ...escortDraft, escort_phone: e.target.value })}
                  />
                </Field>
                <Field label="Escort Email">
                  <input
                    className={inputClass}
                    type="email"
                    value={escortDraft.escort_email ?? ""}
                    onChange={(e) => onUpdateEscort(escort.id, { ...escortDraft, escort_email: e.target.value })}
                  />
                </Field>
              </div>
              <button
                className={`${buttonClass} mt-4`}
                onClick={() => onSaveEscort(escort.id)}
              >
                Save Escort Details
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CompletionChecklist({
  school,
  stats,
}: {
  school: SchoolData;
  stats: { events: number; participants: number; escortsFilled: number; totalEscorts: number };
}) {
  const checks = [
    { label: "School Profile Complete", done: Boolean(school.name && school.city) },
    { label: "Events Selected", done: stats.events > 0 },
    { label: "Participants Added", done: stats.participants > 0 },
    {
      label: "Escort Details",
      done: stats.totalEscorts === 0 || stats.escortsFilled === stats.totalEscorts,
    },
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const progress = (completedCount / checks.length) * 100;

  return (
    <div className="rounded-xl border border-[#D4AF37]/20 bg-linear-to-br from-[#D4AF37]/10 to-[#D4AF37]/5 p-8 backdrop-blur-md">
      <h2 className="font-display text-2xl font-semibold text-white">Registration Completion</h2>

      <div className="mt-6 space-y-4">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center gap-3">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                check.done
                  ? "border-[#D4AF37] bg-[#D4AF37] text-black"
                  : "border-white/20 bg-transparent text-transparent"
              }`}
            >
              ✓
            </div>
            <span className={check.done ? "text-white" : "text-white/60"}>{check.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wider text-white/60">Overall Progress</p>
          <p className="font-semibold text-[#D4AF37]">{Math.round(progress)}%</p>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-linear-to-r from-[#D4AF37] to-[#E7C955] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// EVENT SETUP COMPONENT
// ============================================================================

function blankEventDraft(): EventFormDraft {
  return {
    coordinator: { name: "", phone: "", email: "" },
    subEvents: {},
  };
}

function participantsFromConfig(config: SubEventConfig) {
  return config.participant_slots.map((slot) => ({
    slot_index: slot.slot,
    participant_name: "",
    class: String(slot.class_range[0] ?? ""),
  }));
}

function draftFromRegistration(registration: Registration | undefined): EventFormDraft {
  if (!registration) return blankEventDraft();

  return {
    coordinator: {
      name: registration.coordinator_name,
      phone: registration.coordinator_phone,
      email: registration.coordinator_email,
    },
    subEvents: Object.fromEntries(
      registration.sub_event_entries.map((entry) => [
        entry.sub_event_key,
        entry.participants.map((participant) => ({
          slot_index: participant.slot_index,
          participant_name: participant.participant_name,
          class: participant.class,
        })),
      ]),
    ),
  };
}

function PrincipalEventSetup({
  config,
  registrations,
  onSaved,
}: {
  config: SubEventConfig[];
  registrations: Registration[];
  onSaved: () => Promise<void>;
}) {
  const [activeEvent, setActiveEvent] = useState<PortalEventSlug>("meraki");
  const [drafts, setDrafts] = useState<Record<PortalEventSlug, EventFormDraft>>(
    EVENT_OPTIONS.reduce(
      (acc, event) => ({
        ...acc,
        [event.slug]: draftFromRegistration(
          registrations.find((registration) => registration.event_slug === event.slug),
        ),
      }),
      {} as Record<PortalEventSlug, EventFormDraft>,
    ),
  );
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDrafts(
      EVENT_OPTIONS.reduce(
        (acc, event) => ({
          ...acc,
          [event.slug]: draftFromRegistration(
            registrations.find((registration) => registration.event_slug === event.slug),
          ),
        }),
        {} as Record<PortalEventSlug, EventFormDraft>,
      ),
    );
  }, [registrations]);

  const activeConfig = useMemo(
    () => config.filter((item) => item.event_slug === activeEvent),
    [activeEvent, config],
  );

  const draft = drafts[activeEvent] ?? blankEventDraft();

  function updateDraft(slug: PortalEventSlug, updater: (draft: EventFormDraft) => EventFormDraft) {
    setDrafts((current) => {
      const currentDraft = current[slug] ?? blankEventDraft();
      return { ...current, [slug]: updater(currentDraft) };
    });
  }

  function toggleSubEvent(item: SubEventConfig, checked: boolean) {
    updateDraft(item.event_slug, (current) => {
      const subEvents = { ...current.subEvents };
      if (checked) subEvents[item.sub_event_key] = participantsFromConfig(item);
      else delete subEvents[item.sub_event_key];
      return { ...current, subEvents };
    });
  }

  function updateParticipant(
    subEventKey: string,
    slotIndex: number,
    field: "participant_name" | "class",
    value: string,
  ) {
    updateDraft(activeEvent, (current) => ({
      ...current,
      subEvents: {
        ...current.subEvents,
        [subEventKey]: current.subEvents[subEventKey].map((participant) =>
          participant.slot_index === slotIndex ? { ...participant, [field]: value } : participant,
        ),
      },
    }));
  }

  async function saveEvent() {
    setSaving(true);
    setStatus("");

    const trimmedEmail = draft.coordinator.email.trim();
    if (!draft.coordinator.name.trim() || !draft.coordinator.phone.trim() || !trimmedEmail) {
      setStatus("Please fill in coordinator name, phone, and email before saving.");
      setSaving(false);
      return;
    }

    const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (!emailIsValid) {
      setStatus("Please enter a valid coordinator email address.");
      setSaving(false);
      return;
    }

    const subEvents = Object.entries(draft.subEvents).map(([sub_event_key, participants]) => ({
      sub_event_key,
      participants,
    }));

    if (subEvents.length === 0) {
      setStatus("Select at least one sub-event before saving.");
      setSaving(false);
      return;
    }

    for (const event of subEvents) {
      for (const participant of event.participants) {
        if (!participant.participant_name.trim() || !participant.class.trim()) {
          setStatus("Please complete participant name and class for all selected sub-events.");
          setSaving(false);
          return;
        }
      }
    }

    try {
      await apiFetch(`/api/dashboard/events/${activeEvent}`, {
        method: "PUT",
        body: JSON.stringify({
          coordinator: {
            ...draft.coordinator,
            email: trimmedEmail,
          },
          sub_events: subEvents,
        }),
      });
      setStatus(`${eventName(activeEvent)} details saved.`);
      await onSaved();
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/8 bg-white/4 p-8 backdrop-blur-xl">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Event Registration</h2>
          <p className="mt-1 text-sm text-white/60">Setup coordinators and participants for each event.</p>
        </div>
        {status && <p className="text-sm text-[#D4AF37]">{status}</p>}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {EVENT_OPTIONS.map((event) => {
          const saved = registrations.some((registration) => registration.event_slug === event.slug);
          return (
            <button
              key={event.slug}
              className={activeEvent === event.slug ? buttonClass : ghostButtonClass}
              onClick={() => setActiveEvent(event.slug)}
              type="button"
            >
              {event.name}
              {saved && <span className="ml-1 text-xs">✓</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Field label="Coordinator Name">
          <input
            className={inputClass}
            value={draft.coordinator.name}
            onChange={(e) =>
              updateDraft(activeEvent, (current) => ({
                ...current,
                coordinator: { ...current.coordinator, name: e.target.value },
              }))
            }
          />
        </Field>
        <Field label="Coordinator Phone">
          <input
            className={inputClass}
            value={draft.coordinator.phone}
            onChange={(e) =>
              updateDraft(activeEvent, (current) => ({
                ...current,
                coordinator: { ...current.coordinator, phone: e.target.value },
              }))
            }
          />
        </Field>
        <Field label="Coordinator Email">
          <input
            className={inputClass}
            type="email"
            value={draft.coordinator.email}
            onChange={(e) =>
              updateDraft(activeEvent, (current) => ({
                ...current,
                coordinator: { ...current.coordinator, email: e.target.value },
              }))
            }
          />
        </Field>
      </div>

      <div className="mt-8 space-y-4">
        {activeConfig.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/16 p-5 text-sm text-white/60">
            No sub-event config exists for {eventName(activeEvent)} yet.
          </div>
        ) : (
          activeConfig.map((item) => {
            const participants = draft.subEvents[item.sub_event_key];
            return (
              <div key={item.sub_event_key} className="rounded-lg border border-white/8 bg-black/20 p-4">
                <label className="flex items-center justify-between gap-3">
                  <span className="font-semibold text-white">{item.sub_event_name}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(participants)}
                    onChange={(e) => toggleSubEvent(item, e.target.checked)}
                    className="h-5 w-5 cursor-pointer accent-[#D4AF37]"
                  />
                </label>

                {participants ? (
                  <div className="mt-4 grid gap-3">
                    {participants.map((participant) => {
                      const slot = item.participant_slots.find((s) => s.slot === participant.slot_index);
                      return (
                        <div key={participant.slot_index} className="grid gap-3 md:grid-cols-[1fr_140px]">
                          <Field label={slot?.label ?? `Participant ${participant.slot_index}`}>
                            <input
                              className={inputClass}
                              value={participant.participant_name}
                              onChange={(e) => updateParticipant(item.sub_event_key, participant.slot_index, "participant_name", e.target.value)}
                            />
                          </Field>
                          <Field label="Class">
                            <select
                              className={inputClass}
                              value={participant.class}
                              onChange={(e) => updateParticipant(item.sub_event_key, participant.slot_index, "class", e.target.value)}
                            >
                              {(slot?.class_range ?? []).map((klass) => (
                                <option key={klass} value={klass}>{klass}</option>
                              ))}
                            </select>
                          </Field>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <button className={`${buttonClass} mt-8`} disabled={saving} onClick={saveEvent} type="button">
        {saving ? "Saving..." : `Save ${eventName(activeEvent)}`}
      </button>
    </div>
  );
}
