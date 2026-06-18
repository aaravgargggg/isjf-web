import { canAccessEvent, requireRole } from "@/lib/backend/auth";
import { apiError, ok, stripHtml, validationError } from "@/lib/backend/http";
import { generatePassword } from "@/lib/backend/password";
import { dashboardEventSchema, eventSlugSchema } from "@/lib/backend/schemas";
import { sendCoordinatorConfirmation } from "@/lib/email/messages";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type Ctx = { params: Promise<{ event: string }> };

export async function PUT(request: Request, ctx: Ctx) {
  try {
    const session = await requireRole(request, ["principal"]);
    if (!session.school_id) return apiError("School profile is incomplete.", 403, "NO_SCHOOL");

    const { event } = await ctx.params;
    const eventSlug = eventSlugSchema.safeParse(event);
    if (!eventSlug.success) return validationError(eventSlug.error);

    if (!canAccessEvent({ ...session, role: "main_admin" }, eventSlug.data)) {
      return apiError("Invalid event scope.", 403, "EVENT_FORBIDDEN");
    }

    const parsed = dashboardEventSchema.safeParse(await request.json());
    if (!parsed.success) return validationError(parsed.error);

    const payload = parsed.data;
    const supabase = createSupabaseAdminClient();

    const { data: existingByEmail } = await supabase
      .from("event_registrations")
      .select("id, school_id, event_slug")
      .eq("coordinator_email", payload.coordinator.email)
      .maybeSingle();

    if (
      existingByEmail &&
      (existingByEmail.school_id !== session.school_id || existingByEmail.event_slug !== eventSlug.data)
    ) {
      return apiError("This coordinator email is already used for another event.", 409, "DUPLICATE_COORDINATOR");
    }

    const { data: existingRegistration } = await supabase
      .from("event_registrations")
      .select("id")
      .eq("school_id", session.school_id)
      .eq("event_slug", eventSlug.data)
      .maybeSingle();

    let coordinatorPassword: string | null = null;

    if (!existingRegistration) {
      coordinatorPassword = generatePassword();
      console.log(`Generated coordinator password for ${payload.coordinator.email}: ${coordinatorPassword}`);
      const coordinatorUser = await supabase.auth.admin.createUser({
        email: payload.coordinator.email,
        password: coordinatorPassword,
        email_confirm: true,
      });
      if (coordinatorUser.error || !coordinatorUser.data.user) throw coordinatorUser.error;

      const { error: profileError } = await supabase.from("profiles").insert({
        id: coordinatorUser.data.user.id,
        role: "coordinator",
        school_id: session.school_id,
        event_slug: eventSlug.data,
      });
      if (profileError) throw profileError;
    }

    const { data: registration, error: registrationError } = await supabase
      .from("event_registrations")
      .upsert(
        {
          school_id: session.school_id,
          event_slug: eventSlug.data,
          coordinator_name: stripHtml(payload.coordinator.name),
          coordinator_phone: stripHtml(payload.coordinator.phone),
          coordinator_email: payload.coordinator.email,
        },
        { onConflict: "school_id,event_slug" },
      )
      .select("*")
      .single();

    if (registrationError || !registration) throw registrationError;

    const { data: oldEntries } = await supabase
      .from("sub_event_entries")
      .select("id")
      .eq("registration_id", registration.id);

    if (oldEntries?.length) {
      await supabase.from("sub_event_entries").delete().eq("registration_id", registration.id);
    }

    for (const subEvent of payload.sub_events) {
      const { data: entry, error: entryError } = await supabase
        .from("sub_event_entries")
        .insert({
          registration_id: registration.id,
          sub_event_key: stripHtml(subEvent.sub_event_key),
        })
        .select("*")
        .single();

      if (entryError || !entry) throw entryError;

      const participants = subEvent.participants.map((participant) => ({
        entry_id: entry.id,
        slot_index: participant.slot_index,
        participant_name: stripHtml(participant.participant_name),
        class: stripHtml(participant.class),
        section: participant.section ? stripHtml(participant.section) : null,
      }));

      const { error: participantError } = await supabase.from("participants").insert(participants);
      if (participantError) throw participantError;
    }

    await supabase.from("teacher_escorts").upsert(
      {
        school_id: session.school_id,
        event_slug: eventSlug.data,
      },
      { onConflict: "school_id,event_slug" },
    );

    if (coordinatorPassword) {
      await sendCoordinatorConfirmation({
        to: payload.coordinator.email,
        eventSlug: eventSlug.data,
        password: coordinatorPassword,
      });
    }

    return ok({ registration, coordinatorCreated: Boolean(coordinatorPassword) });
  } catch (error) {
    const status = (error as { status?: number }).status ?? 500;
    return apiError((error as Error).message, status, status === 401 ? "UNAUTHENTICATED" : "EVENT_SAVE_FAILED", error);
  }
}
