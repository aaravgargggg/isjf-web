import { canAccessEvent, requireAdmin, requireRole } from "@/lib/backend/auth";
import { apiError, ok } from "@/lib/backend/http";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  try {
    const session = await requireAdmin(request);
    const { id } = await ctx.params;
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
      .eq("id", id)
      .single();

    if (error || !school) return apiError("School not found.", 404, "SCHOOL_NOT_FOUND");
    if (
      session.role !== "main_admin" &&
      !school.event_registrations?.some((registration: { event_slug: string }) =>
        canAccessEvent(session, registration.event_slug),
      )
    ) {
      return apiError("You cannot view this school.", 403, "SCHOOL_FORBIDDEN");
    }

    return ok({ school });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}

export async function DELETE(request: Request, ctx: Ctx) {
  try {
    await requireRole(request, ["main_admin"]);
    const { id } = await ctx.params;
    const supabase = createSupabaseAdminClient();

    const { data: profiles } = await supabase.from("profiles").select("id").eq("school_id", id);
    const { error } = await supabase.from("schools").delete().eq("id", id);
    if (error) return apiError("Could not delete school.", 500, "SCHOOL_DELETE_FAILED", error);

    await Promise.all((profiles ?? []).map((profile) => supabase.auth.admin.deleteUser(profile.id)));
    return ok({ deleted: true });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
