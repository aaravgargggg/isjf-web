import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok } from "@/lib/backend/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const session = await requireAdmin(request);
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("schools")
      .select("*, event_registrations(event_slug, coordinator_name, coordinator_email, coordinator_phone)")
      .order("registered_at", { ascending: false });

    if (error) return apiError("Could not fetch schools.", 500, "SCHOOLS_FETCH_FAILED", error);

    const schools =
      session.role === "main_admin"
        ? data
        : data?.filter((school) =>
            school.event_registrations?.some((registration: { event_slug: string }) =>
              canAccessEvent(session, registration.event_slug),
            ),
          );

    return ok({ schools });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
