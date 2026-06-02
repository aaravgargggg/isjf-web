import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { apiError, getClientIp, ok, stripHtml, validationError } from "@/lib/backend/http";
import { generatePassword } from "@/lib/backend/password";
import { rateLimit } from "@/lib/backend/rate-limit";
import { registrationSchema } from "@/lib/backend/schemas";
import { sendPrincipalConfirmation } from "@/lib/email/messages";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limited = rateLimit(`register:${ip}`, 3);
  if (!limited.allowed) return apiError("Too many registration attempts.", 429, "RATE_LIMITED");

  const parsed = registrationSchema.safeParse(await request.json());
  if (!parsed.success) return validationError(parsed.error);

  const payload = parsed.data;
  const supabase = createSupabaseAdminClient();
  const createdUserIds: string[] = [];
  let createdSchoolId: string | null = null;

  const { data: existingSchool, error: existingSchoolError } = await supabase
    .from("schools")
    .select("id")
    .eq("principal_email", payload.school.principal_email)
    .maybeSingle();

  if (existingSchoolError) {
    return apiError("Could not check existing registrations.", 500, "REGISTRATION_LOOKUP_FAILED", existingSchoolError);
  }

  if (existingSchool) {
    return apiError("This principal email is already registered.", 409, "DUPLICATE_PRINCIPAL");
  }

  try {
    const principalPassword = generatePassword();
    const principalUser = await supabase.auth.admin.createUser({
      email: payload.school.principal_email,
      password: principalPassword,
      email_confirm: true,
    });
    if (principalUser.error || !principalUser.data.user) throw principalUser.error;
    createdUserIds.push(principalUser.data.user.id);

    const { data: school, error: schoolError } = await supabase
      .from("schools")
      .insert({
        name: stripHtml(payload.school.name),
        branch: payload.school.branch ? stripHtml(payload.school.branch) : null,
        full_address: stripHtml(payload.school.full_address),
        city: stripHtml(payload.school.city),
        principal_name: stripHtml(payload.school.principal_name),
        principal_email: payload.school.principal_email,
      })
      .select("*")
      .single();
    if (schoolError || !school) throw schoolError;
    createdSchoolId = school.id;

    const { error: profileError } = await supabase.from("profiles").insert({
      id: principalUser.data.user.id,
      role: "principal",
      school_id: school.id,
      event_slug: null,
    });
    if (profileError) throw profileError;

    await sendPrincipalConfirmation({
      to: payload.school.principal_email,
      schoolName: payload.school.name,
      password: principalPassword,
      events: [],
    });

    return ok({ schoolId: school.id });
  } catch (error) {
    await Promise.all(createdUserIds.map((id) => supabase.auth.admin.deleteUser(id)));
    if (createdSchoolId) await supabase.from("schools").delete().eq("id", createdSchoolId);
    return apiError("Registration failed.", 500, "REGISTRATION_FAILED", error);
  }
}
