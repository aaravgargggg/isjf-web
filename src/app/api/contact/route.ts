import { apiError, getClientIp, ok, stripHtml, validationError } from "@/lib/backend/http";
import { rateLimit } from "@/lib/backend/rate-limit";
import { contactSchema } from "@/lib/backend/schemas";
import { sendEmail } from "@/lib/email/messages";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limited = rateLimit(`contact:${ip}`, 5);
  if (!limited.allowed) return apiError("Too many contact submissions.", 429, "RATE_LIMITED");

  const parsed = contactSchema.safeParse(await request.json());
  if (!parsed.success) return validationError(parsed.error);

  const data = {
    name: stripHtml(parsed.data.name),
    email: stripHtml(parsed.data.email),
    message: stripHtml(parsed.data.message),
  };

  await sendEmail({
    to: process.env.CONTACT_TO_EMAIL ?? process.env.MAIN_ADMIN_EMAIL ?? data.email,
    subject: `ISJF contact form: ${data.name}`,
    html: `<p><strong>From:</strong> ${data.name} (${data.email})</p><p>${data.message}</p>`,
  });

  return ok({ received: true });
}
