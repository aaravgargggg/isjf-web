import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient, createSupabaseProxyClient } from "@/lib/supabase/server";

const protectedPrefixes = ["/principal", "/coordinator", "/admin"];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const response = NextResponse.next();

  if (!protectedPrefixes.some((prefix) => path.startsWith(prefix))) {
    return response;
  }

  let userId: string | undefined;
  try {
    const supabase = createSupabaseProxyClient(request, response);
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id;
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (!userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role, event_slug")
    .eq("id", userId)
    .single();

  if (!profile) return NextResponse.redirect(new URL("/login", request.url));

  if (path.startsWith("/principal") && profile.role !== "principal") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (path.startsWith("/coordinator") && profile.role !== "coordinator") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (path.startsWith("/admin") && !["main_admin", "event_admin"].includes(profile.role)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (profile.role === "event_admin" && !path.startsWith(`/admin/${profile.event_slug}`)) {
    return NextResponse.redirect(new URL(`/admin/${profile.event_slug}`, request.url));
  }

  return response;
}

export const config = {
  matcher: ["/principal/:path*", "/coordinator/:path*", "/admin/:path*"],
};
