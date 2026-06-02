import { requireRole } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { schoolCodeSchema } from "@/lib/backend/schemas";
import { sendSchoolCodeEmail } from "@/lib/email/messages";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const session = await requireRole(request, ["main_admin"]);
    const parsed = schoolCodeSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const supabase = createSupabaseAdminClient();
    const code = stripHtml(parsed.data.code);
    const { data: school, error } = await supabase
      .from("schools")
      .update({ school_code: code, code_assigned_at: new Date().toISOString() })
      .eq("id", parsed.data.schoolId)
      .select("*, event_registrations(coordinator_email)")
      .single();

    if (error || !school) return apiError("Could not assign school code.", 500, "SCHOOL_CODE_FAILED", error);

    const recipients = [
      school.principal_email,
      ...(school.event_registrations ?? []).map((registration: { coordinator_email: string }) => registration.coordinator_email),
    ];

    await sendSchoolCodeEmail({ to: recipients, schoolName: school.name, code });
    await supabase.from("email_log").insert({
      sent_by: session.userId,
      email_type: "school_code",
      recipient_type: "school_code",
      subject: "Your ISJF 2026 school code",
      body: code,
      recipient_count: recipients.length,
    });

    return ok({ schoolId: school.id, code, recipients: recipients.length });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN");
  }
}
