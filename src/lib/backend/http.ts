import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function apiError(
  message: string,
  status: number,
  code: string,
  details?: unknown,
) {
  return NextResponse.json(
    {
      error: message,
      code,
      ...(process.env.NODE_ENV === "development" && details ? { details } : {}),
    },
    { status },
  );
}

export function validationError(error: ZodError) {
  return apiError("Invalid request body.", 400, "VALIDATION_ERROR", error.flatten());
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || "unknown";

  return request.headers.get("x-real-ip") ?? "unknown";
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, "").trim();
}
