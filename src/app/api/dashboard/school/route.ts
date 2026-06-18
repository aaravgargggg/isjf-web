import { requireRole } from "@/lib/backend/auth";
import { apiError, ok } from "@/lib/backend/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const session = await requireRole(request, ["principal", "coordinator"]);
    if (!session.school_id) return apiError("School profile is incomplete.", 403, "NO_SCHOOL");

    const supabase = createSupabaseAdminClient();
    const { data: school, error } = await supabase
      .from("schools")
      .select(`
        *,
        event_registrations (
          *,
          sub_event_entries (
            *,
            participants (*)
          )
        ),
        teacher_escorts (*)
      `)
      .eq("id", session.school_id)
      .single();

    if (error) {
      return apiError(
        `Could not fetch dashboard data. ${error?.message ?? ""}`,
        500,
        "DASHBOARD_FETCH_FAILED",
        {
          ...(error?.details ? { details: error.details } : {}),
          ...(error?.hint ? { hint: error.hint } : {}),
          ...(error?.code ? { code: error.code } : {}),
        },
      );
    }

    if (session.role === "coordinator") {
      school.event_registrations = school.event_registrations?.filter(
        (registration: { event_slug: string }) => registration.event_slug === session.event_slug,
      );
      school.teacher_escorts = school.teacher_escorts?.filter(
        (escort: { event_slug: string }) => escort.event_slug === session.event_slug,
      );
    }

    return ok({ school });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
