import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError } from "@/lib/backend/http";
import { buildWorkbook } from "@/lib/excel/buildWorkbook";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function first<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function GET(request: Request) {
  try {
    const session = await requireAdmin(request);
    const { searchParams } = new URL(request.url);
    const event = searchParams.get("event");

    if (event && !canAccessEvent(session, event)) {
      return apiError("You cannot export this event.", 403, "EVENT_FORBIDDEN");
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("participants")
      .select(`
        slot_index,
        participant_name,
        class,
        section,
        sub_event_entries (
          sub_event_key,
          event_registrations (
            event_slug,
            coordinator_name,
            coordinator_email,
            schools (name, branch, city, school_code, principal_name, principal_email)
          )
        )
      `);

    if (error) return apiError("Could not build export.", 500, "EXPORT_FETCH_FAILED", error);

    const rows = (data ?? [])
      .filter((participant) => {
        const entry = first(participant.sub_event_entries);
        const registration = first(entry?.event_registrations);
        const eventSlug = registration?.event_slug;
        return event ? eventSlug === event : canAccessEvent(session, eventSlug);
      })
      .map((participant) => {
        const entry = first(participant.sub_event_entries);
        const registration = first(entry?.event_registrations);
        const school = first(registration?.schools);
        return {
          school_code: school?.school_code,
          school_name: school?.name,
          branch: school?.branch,
          city: school?.city,
          principal_name: school?.principal_name,
          principal_email: school?.principal_email,
          event_slug: registration?.event_slug,
          sub_event_key: entry?.sub_event_key,
          coordinator_name: registration?.coordinator_name,
          coordinator_email: registration?.coordinator_email,
          slot_index: participant.slot_index,
          participant_name: participant.participant_name,
          class: participant.class,
          section: participant.section,
        };
      });

    const buffer = buildWorkbook(rows);
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="isjf-export${event ? `-${event}` : ""}.xlsx"`,
      },
    });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
