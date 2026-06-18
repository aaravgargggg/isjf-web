import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { CookieOptions } from "@supabase/ssr";
import { z } from "zod";
import { apiError, validationError } from "@/lib/backend/http";
import {
  createSupabaseAdminClient,
  getSupabasePublishableKey,
  getSupabaseUrl,
} from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json());
  if (!parsed.success) return validationError(parsed.error);

  const cookiesToSet: { name: string; value: string; options: CookieOptions }[] = [];
  const supabase = createServerClient(
    getSupabaseUrl(),
    getSupabasePublishableKey(),
    {
      cookies: {
        getAll() {
          return [];
        },
        setAll(nextCookies) {
          nextCookies.forEach((cookie) => cookiesToSet.push(cookie));
        },
      },
    },
  );

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return apiError("Invalid email or password.", 401, "INVALID_CREDENTIALS");

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role, school_id, event_slug")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile?.role) {
    return apiError(
      "Your account is not configured for access. Contact support.",
      403,
      "PROFILE_NOT_FOUND",
    );
  }

  const redirectTo =
    profile.role === "principal"
      ? "/principal"
      : profile.role === "coordinator"
        ? "/coordinator"
        : profile.role === "event_admin"
          ? `/admin/${profile.event_slug}`
          : profile.role === "main_admin"
            ? "/admin"
            : "/login";

  const response = NextResponse.json(
    {
      user: { id: data.user.id, email: data.user.email },
      profile,
      redirectTo,
    },
  );

  cookiesToSet.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, {
      ...options,
      path: options?.path ?? "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  });

  return response;
}
