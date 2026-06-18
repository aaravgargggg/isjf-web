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

type Participant = {
  id: string;
  slot_index: number;
  participant_name: string;
  class: string;
  section: string | null;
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
    return <section className={panelClass}>{status || "Loading..."}</section>;
  }

  return (
    <div className="grid gap-5 pb-36">
      <section className={`${panelClass} grid gap-4 md:grid-cols-4`}>
        <Metric label="School" value={school.name} />
        <Metric label="City" value={school.city} />
        <Metric label="School code" value={school.school_code ?? "Pending"} />
        <Metric label="Events" value={String(school.event_registrations.length)} />
      </section>

      {status ? <p className="text-sm text-[#D4AF37]">{status}</p> : null}

      {mode === "principal" ? (
        <PrincipalEventSetup config={config} registrations={school.event_registrations} onSaved={load} />
      ) : null}

      {school.event_registrations.map((registration) => {
        const escort = school.teacher_escorts.find(
          (item) => item.event_slug === registration.event_slug,
        );
        const escortDraft = escort ? escortDrafts[escort.id] : null;

        return (
          <section key={registration.id} className={panelClass}>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {eventName(registration.event_slug)}
                </h2>
                <p className="mt-1 text-sm text-white/55">
                  {registration.coordinator_name} | {registration.coordinator_email} | {registration.coordinator_phone}
                </p>
              </div>
              <span className="rounded-[8px] border border-white/[0.1] px-3 py-2 text-xs uppercase tracking-[0.18em] text-white/55">
                {mode}
              </span>
            </div>

            <div className="mt-5 grid gap-4">
              {registration.sub_event_entries.map((entry) => (
                <div key={entry.id} className="overflow-hidden rounded-[8px] border border-white/[0.08]">
                  <div className="border-b border-white/[0.08] bg-black/20 px-4 py-3 font-semibold">
                    {entry.sub_event_key}
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="text-xs uppercase tracking-[0.16em] text-white/45">
                        <tr>
                          <th className="px-4 py-3">Slot</th>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Class</th>
                          <th className="px-4 py-3">Section</th>
                          <th className="px-4 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {entry.participants.map((participant) => {
                          const draft = editing[participant.id];
                          return (
                            <tr key={participant.id} className="border-t border-white/[0.06]">
                              <td className="px-4 py-3">{participant.slot_index}</td>
                              <td className="px-4 py-3">
                                {draft ? (
                                  <input className={inputClass} value={draft.participant_name} onChange={(e) => setEditing((current) => ({ ...current, [participant.id]: { ...draft, participant_name: e.target.value } }))} />
                                ) : participant.participant_name}
                              </td>
                              <td className="px-4 py-3">
                                {draft ? (
                                  <input className={inputClass} value={draft.class} onChange={(e) => setEditing((current) => ({ ...current, [participant.id]: { ...draft, class: e.target.value } }))} />
                                ) : participant.class}
                              </td>
                              <td className="px-4 py-3">
                                {draft ? (
                                  <input className={inputClass} value={draft.section ?? ""} onChange={(e) => setEditing((current) => ({ ...current, [participant.id]: { ...draft, section: e.target.value } }))} />
                                ) : participant.section}
                              </td>
                              <td className="px-4 py-3">
                                {draft ? (
                                  <button className={buttonClass} onClick={() => saveParticipant(participant.id)} type="button">Save</button>
                                ) : (
                                  <button className={ghostButtonClass} onClick={() => setEditing((current) => ({ ...current, [participant.id]: participant }))} type="button">Edit</button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            {escort?.form_unlocked && escortDraft ? (
              <div className="mt-5 rounded-[8px] border border-[#D4AF37]/20 bg-[#D4AF37]/[0.04] p-4">
                <h3 className="font-semibold">Teacher escort</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <Field label="Name">
                    <input className={inputClass} value={escortDraft.escort_name ?? ""} onChange={(e) => setEscortDrafts((current) => ({ ...current, [escort.id]: { ...escortDraft, escort_name: e.target.value } }))} />
                  </Field>
                  <Field label="Phone">
                    <input className={inputClass} value={escortDraft.escort_phone ?? ""} onChange={(e) => setEscortDrafts((current) => ({ ...current, [escort.id]: { ...escortDraft, escort_phone: e.target.value } }))} />
                  </Field>
                  <Field label="Email">
                    <input className={inputClass} type="email" value={escortDraft.escort_email ?? ""} onChange={(e) => setEscortDrafts((current) => ({ ...current, [escort.id]: { ...escortDraft, escort_email: e.target.value } }))} />
                  </Field>
                </div>
                <button className={`${buttonClass} mt-4`} onClick={() => saveEscort(escort.id)} type="button">
                  Save escort
                </button>
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

type EventFormDraft = {
  coordinator: {
    name: string;
    phone: string;
    email: string;
  };
  subEvents: Record<string, Omit<Participant, "id">[]>;
};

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
    section: "",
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
          section: participant.section ?? "",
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
    field: "participant_name" | "class" | "section",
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
    try {
      await apiFetch(`/api/dashboard/events/${activeEvent}`, {
        method: "PUT",
        body: JSON.stringify({
          coordinator: draft.coordinator,
          sub_events: Object.entries(draft.subEvents).map(([sub_event_key, participants]) => ({
            sub_event_key,
            participants,
          })),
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
    <section className={panelClass}>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold">Fill event registrations</h2>
          <p className="mt-1 text-sm text-white/55">
            Principal fills coordinator and participant details for each event here.
          </p>
        </div>
        <p className="text-sm text-[#D4AF37]">{status}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {EVENT_OPTIONS.map((event) => {
          const saved = registrations.some((registration) => registration.event_slug === event.slug);
          return (
            <button
              key={event.slug}
              className={activeEvent === event.slug ? buttonClass : ghostButtonClass}
              onClick={() => setActiveEvent(event.slug)}
              type="button"
            >
              {event.name}{saved ? " saved" : ""}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <Field label="Teacher coordinator name">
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
        <Field label="Teacher coordinator phone">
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
        <Field label="Teacher coordinator email">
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

      <div className="mt-5 grid gap-4">
        {activeConfig.length === 0 ? (
          <div className="rounded-[8px] border border-dashed border-white/[0.16] p-5 text-sm text-white/60">
            No sub-event config exists for {eventName(activeEvent)} yet. Add the event rules in Supabase.
          </div>
        ) : (
          activeConfig.map((item) => {
            const participants = draft.subEvents[item.sub_event_key];
            return (
              <div key={item.sub_event_key} className="rounded-[8px] border border-white/[0.08] bg-black/20 p-4">
                <label className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{item.sub_event_name}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(participants)}
                    onChange={(e) => toggleSubEvent(item, e.target.checked)}
                  />
                </label>

                {participants ? (
                  <div className="mt-4 grid gap-3">
                    {participants.map((participant) => {
                      const slot = item.participant_slots.find((s) => s.slot === participant.slot_index);
                      return (
                        <div key={participant.slot_index} className="grid gap-3 md:grid-cols-[1fr_140px_120px]">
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
                          <Field label="Section">
                            <input
                              className={inputClass}
                              value={participant.section ?? ""}
                              onChange={(e) => updateParticipant(item.sub_event_key, participant.slot_index, "section", e.target.value)}
                            />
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

      <button className={`${buttonClass} mt-5`} disabled={saving} onClick={saveEvent} type="button">
        {saving ? "Saving..." : `Save ${eventName(activeEvent)}`}
      </button>
    </section>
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
