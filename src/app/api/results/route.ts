import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { requireAdmin, canAccessEvent } from "@/lib/backend/auth";
import { apiError, ok, validationError } from "@/lib/backend/http";
import { resultSchema } from "@/lib/backend/schemas";

export async function GET() {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("results")
    .select("*")
    .order("posted_at", { ascending: false });

  if (error) return apiError("Could not fetch results.", 500, "RESULTS_FETCH_FAILED", error);
  return ok({ results: data });
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin(request);
    const parsed = resultSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);
    if (!canAccessEvent(session, parsed.data.event_slug)) {
      return apiError("You cannot post results for this event.", 403, "EVENT_FORBIDDEN");
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("results")
      .upsert({ ...parsed.data, posted_by: session.userId }, { onConflict: "event_slug,position" })
      .select("*")
      .single();

    if (error) return apiError("Could not save result.", 500, "RESULT_SAVE_FAILED", error);
    return ok({ result: data });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
