/** Client-side auth flag — wire to real auth when available. */
export const AUTH_STORAGE_KEY = "isjf_auth";

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AUTH_STORAGE_KEY) === "true";
}

export function getRegisterHref(): string {
  return isLoggedIn() ? "/dashboard" : "/register";
}
