import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok } from "@/lib/backend/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin(request);
    const { id } = await ctx.params;
    const supabase = createSupabaseAdminClient();

    const { data: current, error: currentError } = await supabase
      .from("edit_notifications")
      .select("*")
      .eq("id", id)
      .single();

    if (currentError || !current) return apiError("Notification not found.", 404, "NOTIFICATION_NOT_FOUND");
    if (!canAccessEvent(session, current.event_slug)) {
      return apiError("You cannot update this notification.", 403, "NOTIFICATION_FORBIDDEN");
    }

    const { data, error } = await supabase
      .from("edit_notifications")
      .update({ seen_by_admin: true })
      .eq("id", id)
      .select("*")
      .single();

    if (error) return apiError("Could not update notification.", 500, "NOTIFICATION_UPDATE_FAILED", error);
    return ok({ notification: data });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
