import { z } from "zod";
import { EVENT_SLUGS } from "./constants";

export const eventSlugSchema = z.enum(EVENT_SLUGS);

const text = z.string().trim().min(1);
const optionalText = z.string().trim().optional().nullable();

export const registrationSchema = z.object({
  schools: z.object({
    name: text,
    branch: optionalText,
    full_address: text,
    city: text,
    principal_name: text,
    principal_email: z.string().trim().email(),
  }),
});

export const dashboardEventSchema = z.object({
  coordinator: z.object({
    name: text,
    phone: text,
    email: z.string().trim().email(),
  }),
  sub_events: z
    .array(
      z.object({
        sub_event_key: text,
        participants: z
          .array(
            z.object({
              slot_index: z.number().int().positive(),
              participant_name: text,
              class: text,
              section: optionalText,
            }),
          )
          .min(1),
      }),
    )
    .min(1),
});

export const participantPatchSchema = z.object({
  participant_name: text.optional(),
  class: text.optional(),
  section: optionalText,
});

export const escortPatchSchema = z.object({
  escort_name: text,
  escort_phone: text,
  escort_email: z.string().trim().email(),
});

export const contactSchema = z.object({
  name: text,
  email: z.string().trim().email(),
  message: z.string().trim().min(5),
});

export const resultSchema = z.object({
  event_slug: eventSlugSchema,
  position: z.number().int().min(1).max(3),
  school_name: text,
  team_name: optionalText,
});

export const schoolCodeSchema = z.object({
  schoolId: z.string().uuid(),
  code: z.string().trim().min(2).max(30),
});

export const escortRequestSchema = z.object({
  eventSlug: eventSlugSchema,
});

export const customEmailSchema = z.object({
  recipientType: z.string().trim().min(1),
  eventSlug: eventSlugSchema.optional(),
  subject: text,
  body: z.string().trim().min(1),
});
