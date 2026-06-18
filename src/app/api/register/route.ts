import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createSupabaseAdminClient, getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/server";
import { apiError, getClientIp, ok, stripHtml, validationError } from "@/lib/backend/http";
import { generatePassword } from "@/lib/backend/password";
import { rateLimit } from "@/lib/backend/rate-limit";
import { registrationSchema } from "@/lib/backend/schemas";
import { sendPrincipalConfirmation } from "@/lib/email/messages";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limited = rateLimit(`register:${ip}`, 3);
  // if (!limited.allowed) return apiError("Too many registration attempts.", 429, "RATE_LIMITED");

  const parsed = registrationSchema.safeParse(await request.json());
  if (!parsed.success) return validationError(parsed.error);

  const payload = parsed.data;
  const supabase = createSupabaseAdminClient();
  const createdUserIds: string[] = [];
  let createdSchoolId: string | null = null;

  try {
    const { data: existingSchool, error: existingSchoolError } = await supabase
      .from("schools")
      .select("id")
      .eq("principal_email", (payload.schools.principal_email ?? "").trim())
      .maybeSingle();

    if (existingSchoolError) {
      console.error("Registration lookup failed:", existingSchoolError);
      return apiError("Could not check existing registrations.", 500, "REGISTRATION_LOOKUP_FAILED", existingSchoolError);
    }

    if (existingSchool) {
      return apiError("This principal email is already registered.", 409, "DUPLICATE_PRINCIPAL");
    }
  } catch (err) {
    console.error("Unexpected error during registration lookup:", err);
    return apiError("Could not check existing registrations.", 500, "REGISTRATION_LOOKUP_FAILED", err);
  }

  try {
    const principalPassword = generatePassword();
    const principalUser = await supabase.auth.admin.createUser({
      email: payload.schools.principal_email,
      password: principalPassword,
      email_confirm: true,
    });
    if (principalUser.error || !principalUser.data.user) throw principalUser.error;
    createdUserIds.push(principalUser.data.user.id);

    const { data: school, error: schoolError } = await supabase
      .from("schools")
      .insert({
        name: stripHtml(payload.schools.name),
        branch: payload.schools.branch ? stripHtml(payload.schools.branch) : null,
        full_address: stripHtml(payload.schools.full_address),
        city: stripHtml(payload.schools.city),
        principal_name: stripHtml(payload.schools.principal_name),
        principal_email: payload.schools.principal_email,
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
      to: payload.schools.principal_email,
      schoolName: payload.schools.name,
      password: principalPassword,
      events: [],
    });

    const authCookies: { name: string; value: string; options: CookieOptions }[] = [];
    const authClient = createServerClient(getSupabaseUrl(), getSupabasePublishableKey(), {
      cookies: {
        getAll() {
          return [];
        },
        setAll(nextCookies) {
          nextCookies.forEach((cookie) => authCookies.push(cookie));
        },
      },
    });

    const { error: authError } = await authClient.auth.signInWithPassword({
      email: payload.schools.principal_email,
      password: principalPassword,
    });
    if (authError) throw authError;

    const response = ok({ schoolId: school.id, redirectTo: "/principal" });
    authCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, {
        ...options,
        httpOnly: true,
        sameSite: "strict",
      });
    });

    return response;
  } catch (error) {
    console.error("Registration creation failed:", error);
    await Promise.all(createdUserIds.map((id) => supabase.auth.admin.deleteUser(id)));
    if (createdSchoolId) await supabase.from("schools").delete().eq("id", createdSchoolId);
    return apiError("Registration failed.", 500, "REGISTRATION_FAILED", error);
  }
}
