import { EDIT_DEADLINE, EMAIL_FROM, EVENT_NAMES, SITE_URL } from "@/lib/backend/constants";
import { resend } from "./resend";

type EmailPayload = {
  to: string | string[];
  subject: string;
  html: string;
};

function shell(title: string, body: string) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#121212">
      <h1 style="color:#111827">${title}</h1>
      ${body}
      <p style="margin-top:32px;color:#6b7280">ISJF 2026, Seth M. R. Jaipuria School, Gomti Nagar, Lucknow</p>
    </div>
  `;
}

export async function sendEmail(payload: EmailPayload) {
  if (!resend) {
    console.warn("RESEND_API_KEY is not set; skipped email:", payload.subject);
    return { skipped: true };
  }

  return resend.emails.send({
    from: EMAIL_FROM,
    ...payload,
  });
}

export async function sendPrincipalConfirmation(input: {
  to: string;
  schoolName: string;
  password: string;
  events: string[];
}) {
  const eventLine = input.events.length
    ? `${input.schoolName} has been registered for ${input.events.join(", ")}.`
    : `${input.schoolName} has been registered. Event details can now be filled from the principal dashboard.`;

  return sendEmail({
    to: input.to,
    subject: "ISJF 2026 registration received",
    html: shell(
      "Registration received",
      `<p>${eventLine}</p>
       <p>Your dashboard password is <strong>${input.password}</strong>.</p>
       <p>Dashboard: <a href="${SITE_URL}/login">${SITE_URL}/login</a></p>
       <p>Editing deadline: ${EDIT_DEADLINE}</p>`,
    ),
  });
}

export async function sendCoordinatorConfirmation(input: {
  to: string;
  eventSlug: keyof typeof EVENT_NAMES;
  password: string;
}) {
  return sendEmail({
    to: input.to,
    subject: `ISJF 2026 ${EVENT_NAMES[input.eventSlug]} coordinator login`,
    html: shell(
      "Coordinator dashboard access",
      `<p>You are registered as the coordinator for ${EVENT_NAMES[input.eventSlug]}.</p>
       <p>Your dashboard password is <strong>${input.password}</strong>.</p>
       <p>Dashboard: <a href="${SITE_URL}/login">${SITE_URL}/login</a></p>`,
    ),
  });
}

export async function sendSchoolCodeEmail(input: {
  to: string[];
  schoolName: string;
  code: string;
}) {
  return sendEmail({
    to: input.to,
    subject: "Your ISJF 2026 school code",
    html: shell(
      "School code assigned",
      `<p>${input.schoolName}'s ISJF 2026 code is:</p>
       <p style="font-size:28px;font-weight:700;letter-spacing:2px">${input.code}</p>
       <p>This code is your school's identifier for all on-ground activities at Jaipuria Fest 2026.</p>`,
    ),
  });
}

export async function sendEscortRequestEmail(input: {
  to: string[];
  eventSlug: keyof typeof EVENT_NAMES;
}) {
  return sendEmail({
    to: input.to,
    subject: `Teacher escort details required for ${EVENT_NAMES[input.eventSlug]}`,
    html: shell(
      "Teacher escort details required",
      `<p>Please log in to your dashboard to fill in the teacher escort details for ${EVENT_NAMES[input.eventSlug]}.</p>
       <p><a href="${SITE_URL}/login">${SITE_URL}/login</a></p>`,
    ),
  });
}

export async function sendCustomEmail(input: {
  to: string[];
  subject: string;
  body: string;
}) {
  return sendEmail({
    to: input.to,
    subject: input.subject,
    html: shell(input.subject, `<p>${input.body.replace(/\n/g, "<br />")}</p>`),
  });
}
