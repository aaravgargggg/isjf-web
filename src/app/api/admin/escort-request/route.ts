import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok, validationError } from "@/lib/backend/http";
import { escortRequestSchema } from "@/lib/backend/schemas";
import { sendEscortRequestEmail } from "@/lib/email/messages";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const session = await requireAdmin(request);
    const parsed = escortRequestSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);
    if (!canAccessEvent(session, parsed.data.eventSlug)) {
      return apiError("You cannot request escorts for this event.", 403, "EVENT_FORBIDDEN");
    }

    const supabase = createSupabaseAdminClient();
    const { data: registrations, error } = await supabase
      .from("event_registrations")
      .select("school_id, coordinator_email, schools(name, principal_email)")
      .eq("event_slug", parsed.data.eventSlug);

    if (error) return apiError("Could not fetch event registrations.", 500, "REGISTRATIONS_FETCH_FAILED", error);

    const now = new Date().toISOString();
    const escortRows = (registrations ?? []).map((registration) => ({
      school_id: registration.school_id,
      event_slug: parsed.data.eventSlug,
      form_unlocked: true,
      unlocked_at: now,
    }));

    if (escortRows.length) {
      const { error: upsertError } = await supabase
        .from("teacher_escorts")
        .upsert(escortRows, { onConflict: "school_id,event_slug" });
      if (upsertError) return apiError("Could not unlock escort forms.", 500, "ESCORT_UNLOCK_FAILED", upsertError);
    }

    const recipients = Array.from(
      new Set(
        (registrations ?? []).flatMap((registration) => {
          const school = Array.isArray(registration.schools)
            ? registration.schools[0]
            : registration.schools;

          return [registration.coordinator_email, school?.principal_email];
        }).filter(Boolean),
      ),
    ) as string[];

    if (recipients.length) {
      await sendEscortRequestEmail({ to: recipients, eventSlug: parsed.data.eventSlug });
    }

    await supabase.from("email_log").insert({
      sent_by: session.userId,
      email_type: "escort_request",
      recipient_type: `event_coordinators:${parsed.data.eventSlug}`,
      event_slug: parsed.data.eventSlug,
      recipient_count: recipients.length,
    });

    return ok({ schoolsNotified: registrations?.length ?? 0, recipients: recipients.length });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
