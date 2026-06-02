import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok } from "@/lib/backend/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const session = await requireAdmin(request);
    const supabase = createSupabaseAdminClient();
    let query = supabase
      .from("edit_notifications")
      .select("*, schools(name, school_code)")
      .order("edited_at", { ascending: false });

    if (session.role === "event_admin" && session.event_slug) {
      query = query.eq("event_slug", session.event_slug);
    }

    const { data, error } = await query.limit(100);
    if (error) return apiError("Could not fetch notifications.", 500, "NOTIFICATIONS_FETCH_FAILED", error);

    return ok({ notifications: data?.filter((item) => canAccessEvent(session, item.event_slug)) ?? [] });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
