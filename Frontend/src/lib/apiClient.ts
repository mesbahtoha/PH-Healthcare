import { ofetch } from "ofetch";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api/v1";

const TOKEN_KEY = "ph_access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function clearAccessToken() {
  setAccessToken(null);
}

export interface ApiErrorShape {
  success: false;
  message: string;
  statusCode?: number;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  const e = err as {
    data?: { message?: string };
    response?: { _data?: { message?: string } };
    message?: string;
  };
  return (
    e?.data?.message || e?.response?._data?.message || e?.message || fallback
  );
}

let refreshInFlight: Promise<unknown> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!refreshInFlight) {
    refreshInFlight = ofetch(`${BASE_URL}/auth/refresh-token`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => {
        const token =
          (res as { data?: { accessToken?: string } })?.data?.accessToken;
        if (token) setAccessToken(token);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return (await refreshInFlight) as boolean;
}

const apiClient = ofetch.create({
  baseURL: BASE_URL,
  credentials: "include",
  timeout: 30000,
  onRequest({ options }) {
    const token = getAccessToken();
    options.headers = new Headers(options.headers || {});
    if (token && !options.headers.has("Authorization")) {
      options.headers.set("Authorization", `Bearer ${token}`);
    }
  },
  async onResponseError({ request, response, options }) {
    // Retry once on 401 with a refresh-token rotation (cookie based).
    // Skipped when the failed request carried no Authorization header:
    // that means an anonymous visitor (e.g. public page probing /auth/me),
    // and firing POST /auth/refresh-token would only produce a second
    // expected 401 ("Refresh token is missing") in the backend logs.
    const status = response?.status;
    const url = typeof request === "string" ? request : "";
    const alreadyRetried = (options as unknown as Record<string, unknown>).__retried;
    const sentAuth = (() => {
      try {
        const h = new Headers(options.headers || {});
        return h.has("Authorization");
      } catch {
        return false;
      }
    })();
    if (
      status === 401 &&
      sentAuth &&
      !alreadyRetried &&
      !url.includes("/auth/refresh-token") &&
      !url.includes("/auth/login")
    ) {
      const ok = await tryRefresh();
      if (ok) {
        (options as unknown as Record<string, unknown>).__retried = true;
        const token = getAccessToken();
        options.headers = new Headers(options.headers || {});
        if (token) {
          (options.headers as Headers).set(
            "Authorization",
            `Bearer ${token}`,
          );
        }
        return ofetch(request as string, options as never);
      }
      clearAccessToken();
    }
  },
});

export default apiClient;
