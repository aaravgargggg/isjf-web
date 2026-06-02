import {
  createSupabaseAdminClient,
  createSupabaseRequestClient,
  createSupabaseUserClient,
} from "@/lib/supabase/server";
import type { EventSlug, UserRole } from "./constants";
import { ADMIN_ROLES } from "./constants";

export type SessionProfile = {
  userId: string;
  email?: string;
  role: UserRole;
  school_id: string | null;
  event_slug: EventSlug | null;
  accessToken: string;
};

export function getBearerToken(request: Request): string | null {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;

  return header.slice("Bearer ".length);
}

export async function requireSession(request: Request): Promise<SessionProfile> {
  const accessToken = getBearerToken(request);
  const userClient = accessToken
    ? createSupabaseUserClient(accessToken)
    : createSupabaseRequestClient(request);
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    throw Object.assign(new Error("Invalid session."), { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role, school_id, event_slug")
    .eq("id", userData.user.id)
    .single();

  if (profileError || !profile) {
    throw Object.assign(new Error("Profile not found."), { status: 401 });
  }

  return {
    userId: userData.user.id,
    email: userData.user.email,
    role: profile.role,
    school_id: profile.school_id,
    event_slug: profile.event_slug,
    accessToken: accessToken ?? "",
  };
}

export async function requireRole(request: Request, roles: UserRole[]) {
  const session = await requireSession(request);
  if (!roles.includes(session.role)) {
    throw Object.assign(new Error("You do not have access to this resource."), { status: 403 });
  }

  return session;
}

export async function requireAdmin(request: Request) {
  return requireRole(request, ADMIN_ROLES);
}

export function canAccessEvent(session: SessionProfile, eventSlug: string | null | undefined) {
  return session.role === "main_admin" || session.event_slug === eventSlug;
}

export function isEditWindowOpen() {
  return new Date() <= new Date(process.env.EDIT_DEADLINE_IST ?? "2026-08-15T20:00:00+05:30");
}
