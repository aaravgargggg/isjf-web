import { canAccessEvent, requireAdmin } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { customEmailSchema } from "@/lib/backend/schemas";
import { sendCustomEmail } from "@/lib/email/messages";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

function parseEventRecipient(recipientType: string) {
  const [kind, slug] = recipientType.split(":");
  return kind === "event_coordinators" ? slug : null;
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin(request);
    const parsed = customEmailSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const { recipientType } = parsed.data;
    const eventSlug = parseEventRecipient(recipientType) ?? parsed.data.eventSlug;

    if (session.role === "event_admin") {
      if (!eventSlug || recipientType !== `event_coordinators:${session.event_slug}`) {
        return apiError("Event admins may only email their event coordinators.", 403, "RECIPIENT_FORBIDDEN");
      }
    }

    const supabase = createSupabaseAdminClient();
    let recipients: string[] = [];

    if (recipientType === "all_principals") {
      if (session.role !== "main_admin") return apiError("Only main admin can email all principals.", 403, "RECIPIENT_FORBIDDEN");
      const { data } = await supabase.from("schools").select("principal_email");
      recipients = (data ?? []).map((school) => school.principal_email);
    } else if (recipientType === "all") {
      if (session.role !== "main_admin") return apiError("Only main admin can email everyone.", 403, "RECIPIENT_FORBIDDEN");
      const [{ data: schools }, { data: registrations }] = await Promise.all([
        supabase.from("schools").select("principal_email"),
        supabase.from("event_registrations").select("coordinator_email"),
      ]);
      recipients = [
        ...(schools ?? []).map((school) => school.principal_email),
        ...(registrations ?? []).map((registration) => registration.coordinator_email),
      ];
    } else if (eventSlug) {
      if (!canAccessEvent(session, eventSlug)) return apiError("You cannot email this event.", 403, "EVENT_FORBIDDEN");
      const { data } = await supabase
        .from("event_registrations")
        .select("coordinator_email")
        .eq("event_slug", eventSlug);
      recipients = (data ?? []).map((registration) => registration.coordinator_email);
    } else {
      return apiError("Unknown recipient type.", 400, "INVALID_RECIPIENT_TYPE");
    }

    recipients = Array.from(new Set(recipients.filter(Boolean)));
    if (!recipients.length) return apiError("No recipients matched this selection.", 404, "NO_RECIPIENTS");

    const subject = stripHtml(parsed.data.subject);
    const body = stripHtml(parsed.data.body);
    await sendCustomEmail({ to: recipients, subject, body });
    await supabase.from("email_log").insert({
      sent_by: session.userId,
      email_type: "custom",
      recipient_type: recipientType,
      event_slug: eventSlug ?? null,
      subject,
      body,
      recipient_count: recipients.length,
    });

    return ok({ sent: recipients.length });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
