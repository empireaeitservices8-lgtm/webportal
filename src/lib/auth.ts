export type UserRole = "JOB_SEEKER" | "EMPLOYER" | "ADMIN";

const TOKEN_KEY = "d5_access_token";
const ROLE_COOKIE = "d5_role";
const TOKEN_COOKIE = "d5_token";

export function getDashboardPathForRole(role: UserRole | string): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "EMPLOYER":
      return "/dashboard/employer";
    case "JOB_SEEKER":
    default:
      return "/dashboard/job-seeker";
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveClientSession(token: string | undefined, role: UserRole) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
      document.cookie = `${TOKEN_COOKIE}=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
    } else {
      document.cookie = `${TOKEN_COOKIE}=session; path=/; max-age=604800; SameSite=Lax`;
    }
    document.cookie = `${ROLE_COOKIE}=${encodeURIComponent(role)}; path=/; max-age=604800; SameSite=Lax`;
  } catch {
    // ignore storage errors
  }
}

export function clearClientSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
    document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
    document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // ignore
  }
}
