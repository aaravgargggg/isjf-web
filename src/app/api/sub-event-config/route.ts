import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { apiError, ok } from "@/lib/backend/http";
import { eventSlugSchema } from "@/lib/backend/schemas";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const event = searchParams.get("event");
  const supabase = createSupabaseAdminClient();

  let query = supabase
    .from("sub_event_config")
    .select("*")
    .order("event_slug")
    .order("display_order");

  if (event) {
    const parsed = eventSlugSchema.safeParse(event);
    if (!parsed.success) return apiError("Unknown event slug.", 400, "INVALID_EVENT");
    query = query.eq("event_slug", parsed.data);
  }

  const { data, error } = await query;
  if (error) {
    return apiError(
      `Could not fetch sub-event config. ${error?.message ?? ""}`,
      500,
      "CONFIG_FETCH_FAILED",
      {
        ...(error?.details ? { details: error.details } : {}),
        ...(error?.hint ? { hint: error.hint } : {}),
        ...(error?.code ? { code: error.code } : {}),
      },
    );
  }

  return ok({ config: data });
}
