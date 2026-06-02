import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { participantPatchSchema } from "@/lib/backend/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

async function getParticipantScope(id: string) {
  const supabase = createSupabaseAdminClient();
  return supabase
    .from("participants")
    .select("*, sub_event_entries!inner(registration_id, event_registrations!inner(school_id, event_slug))")
    .eq("id", id)
    .single();
}

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin(request);
    const { id } = await ctx.params;
    const parsed = participantPatchSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const scoped = await getParticipantScope(id);
    if (scoped.error || !scoped.data) return apiError("Participant not found.", 404, "PARTICIPANT_NOT_FOUND");
    const registration = scoped.data.sub_event_entries.event_registrations;
    if (!canAccessEvent(session, registration.event_slug)) {
      return apiError("You cannot edit this event.", 403, "EVENT_FORBIDDEN");
    }

    const updates = Object.fromEntries(
      Object.entries(parsed.data).map(([key, value]) => [
        key,
        typeof value === "string" ? stripHtml(value) : value,
      ]),
    );

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("participants")
      .update({ ...updates, last_edited_at: new Date().toISOString(), last_edited_by: session.userId })
      .eq("id", id)
      .select("*")
      .single();

    if (error) return apiError("Could not update participant.", 500, "PARTICIPANT_UPDATE_FAILED", error);
    return ok({ participant: data });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin(request);
    const { id } = await ctx.params;
    const scoped = await getParticipantScope(id);
    if (scoped.error || !scoped.data) return apiError("Participant not found.", 404, "PARTICIPANT_NOT_FOUND");
    if (!canAccessEvent(session, scoped.data.sub_event_entries.event_registrations.event_slug)) {
      return apiError("You cannot delete this event participant.", 403, "EVENT_FORBIDDEN");
    }

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.from("participants").delete().eq("id", id);
    if (error) return apiError("Could not delete participant.", 500, "PARTICIPANT_DELETE_FAILED", error);
    return ok({ deleted: true });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
