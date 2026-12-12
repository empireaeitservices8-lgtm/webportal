import { getAccessToken } from "./auth";
import { API_BASE_URL, getMediaUrl } from "./apiClient";

export { API_BASE_URL };

export function apiUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Strip optional leading `/api` so `/api/jobs` maps cleanly onto `http://localhost:8000/api/v1/jobs/`
  let clean = path.startsWith("/") ? path : `/${path}`;
  if (clean.startsWith("/api/")) {
    clean = clean.slice(4);
  }

  const [pathname, query] = clean.split("?");
  const withTrailingSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return query
    ? `${API_BASE_URL}${withTrailingSlash}?${query}`
    : `${API_BASE_URL}${withTrailingSlash}`;
}

export function resolveMediaUrl(url: string | null | undefined): string {
  return getMediaUrl(url);
}

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getAccessToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
    cache: init.cache ?? "no-store",
  });
}
