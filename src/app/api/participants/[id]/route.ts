import { canAccessEvent, isEditWindowOpen, requireRole } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { participantPatchSchema } from "@/lib/backend/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const session = await requireRole(request, ["principal", "coordinator"]);
    if (!isEditWindowOpen()) return apiError("Editing window has closed.", 403, "EDIT_WINDOW_CLOSED");

    const { id } = await ctx.params;
    const parsed = participantPatchSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const supabase = createSupabaseAdminClient();
    const { data: current, error: currentError } = await supabase
      .from("participants")
      .select("*, sub_event_entries!inner(registration_id, event_registrations!inner(school_id, event_slug))")
      .eq("id", id)
      .single();

    if (currentError || !current) return apiError("Participant not found.", 404, "PARTICIPANT_NOT_FOUND");

    const registration = current.sub_event_entries.event_registrations;
    const sameSchool = session.school_id === registration.school_id;
    const sameEvent = canAccessEvent(session, registration.event_slug);
    if (!sameSchool || (session.role === "coordinator" && !sameEvent)) {
      return apiError("You cannot edit this participant.", 403, "PARTICIPANT_FORBIDDEN");
    }

    const updates = Object.fromEntries(
      Object.entries(parsed.data).map(([key, value]) => [
        key,
        typeof value === "string" ? stripHtml(value) : value,
      ]),
    );

    const { data: participant, error } = await supabase
      .from("participants")
      .update({ ...updates, last_edited_at: new Date().toISOString(), last_edited_by: session.userId })
      .eq("id", id)
      .select("*")
      .single();

    if (error) return apiError("Could not update participant.", 500, "PARTICIPANT_UPDATE_FAILED", error);

    await Promise.all(
      Object.entries(updates).map(([field, newValue]) =>
        supabase.from("edit_notifications").insert({
          school_id: registration.school_id,
          event_slug: registration.event_slug,
          record_type: "participant",
          record_id: id,
          field_changed: field,
          old_value: current[field] ?? null,
          new_value: newValue ?? null,
          edited_by: session.userId,
        }),
      ),
    );

    return ok({ participant });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
