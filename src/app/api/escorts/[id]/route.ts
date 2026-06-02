import { canAccessEvent, isEditWindowOpen, requireRole } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { escortPatchSchema } from "@/lib/backend/schemas";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const session = await requireRole(request, ["principal", "coordinator"]);
    if (!isEditWindowOpen()) return apiError("Editing window has closed.", 403, "EDIT_WINDOW_CLOSED");

    const { id } = await ctx.params;
    const parsed = escortPatchSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const supabase = createSupabaseAdminClient();
    const { data: current, error: currentError } = await supabase
      .from("teacher_escorts")
      .select("*")
      .eq("id", id)
      .single();

    if (currentError || !current) return apiError("Escort row not found.", 404, "ESCORT_NOT_FOUND");
    if (!current.form_unlocked) return apiError("Escort form is not unlocked.", 403, "ESCORT_LOCKED");
    if (session.school_id !== current.school_id || (session.role === "coordinator" && !canAccessEvent(session, current.event_slug))) {
      return apiError("You cannot edit this escort.", 403, "ESCORT_FORBIDDEN");
    }

    const updates = {
      escort_name: stripHtml(parsed.data.escort_name),
      escort_phone: stripHtml(parsed.data.escort_phone),
      escort_email: stripHtml(parsed.data.escort_email),
      filled_at: new Date().toISOString(),
      last_edited_at: new Date().toISOString(),
      last_edited_by: session.userId,
    };

    const { data: escort, error } = await supabase
      .from("teacher_escorts")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) return apiError("Could not update escort.", 500, "ESCORT_UPDATE_FAILED", error);

    await Promise.all(
      ["escort_name", "escort_phone", "escort_email"].map((field) =>
        supabase.from("edit_notifications").insert({
          school_id: current.school_id,
          event_slug: current.event_slug,
          record_type: "escort",
          record_id: id,
          field_changed: field,
          old_value: current[field],
          new_value: updates[field as keyof typeof updates],
          edited_by: session.userId,
        }),
      ),
    );

    return ok({ escort });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
