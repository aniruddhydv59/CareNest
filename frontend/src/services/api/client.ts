export const API_BASE_URL =
  import.meta.env?.VITE_API_BASE_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname.includes('vercel.app') ||
    window.location.hostname.endsWith('swasthbharatyojna.com'))
    ? 'https://carenest-08bu.onrender.com/api/v1'
    : '/api/v1');

export const TOKEN_KEYS = {
  ACCESS: "carenest_access_token",
  REFRESH: "carenest_refresh_token",
  USER: "carenest_user_data",
};

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  meta?: Pagination & Record<string, unknown>;
  error?: string;
  message?: string;
  statusCode: number;
}

interface JsonBody {
  data?: unknown;
  message?: string;
  error?: unknown;
  [key: string]: unknown;
}

function extractErrorMessage(json: JsonBody | null): string | undefined {
  if (!json) {
    return undefined;
  }

  const { error } = json;
  if (typeof error === "string") {
    return error;
  }
  if (Array.isArray(error)) {
    return error.join(", ");
  }
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") {
      return message;
    }
    if (Array.isArray(message)) {
      return message.join(", ");
    }
  }

  return json.message;
}

export function getStoredAccessToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEYS.ACCESS);
  } catch {
    return null;
  }
}

export function getStoredRefreshToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEYS.REFRESH);
  } catch {
    return null;
  }
}

export const AUTH_CHANGE_EVENT = 'carenest:auth-changed';

function notifyAuthChange(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

export function setStoredTokens(
  accessToken: string,
  refreshToken?: string,
  user?: unknown,
): boolean {
  try {
    localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
    if (refreshToken) {
      localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
    }
    if (user) {
      localStorage.setItem(TOKEN_KEYS.USER, JSON.stringify(user));
    }
    notifyAuthChange();
    return true;
  } catch {
    // Storage access fallback (quota exceeded, private browsing, etc.)
    return false;
  }
}

export function clearStoredTokens(): void {
  try {
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
    localStorage.removeItem(TOKEN_KEYS.USER);
    notifyAuthChange();
  } catch {
    // Storage access fallback
  }
}

export function getStoredUser<T = unknown>(): T | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEYS.USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Universal authenticated API fetch wrapper with auto-token refresh & sanitized error envelopes
 */
export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = getStoredAccessToken();
  const headers = new Headers(options.headers || {});

  // Do not set Content-Type for FormData uploads (browser auto-sets boundary)
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  try {
    let response = await fetch(url, {
      credentials: "include",
      ...options,
      headers,
    });

    // Handle token expiration & automatic refresh
    if (
      response.status === 401 &&
      !endpoint.includes("/auth/refresh") &&
      !endpoint.includes("/auth/citizen/otp/verify") &&
      !endpoint.includes("/auth/admin/login") &&
      !endpoint.includes("/auth/super-admin/login")
    ) {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        const retryHeaders = new Headers(options.headers || {});
        if (
          !(options.body instanceof FormData) &&
          !retryHeaders.has("Content-Type")
        ) {
          retryHeaders.set("Content-Type", "application/json");
        }
        const nextToken = getStoredAccessToken();
        if (nextToken) {
          retryHeaders.set("Authorization", `Bearer ${nextToken}`);
        }
        response = await fetch(url, {
          credentials: "include",
          ...options,
          headers: retryHeaders,
        });
      }
    }

    const contentType = response.headers.get("content-type") || "";
    let json: JsonBody | null = null;

    if (contentType.includes("application/json")) {
      json = (await response.json()) as JsonBody;
    } else {
      const text = await response.text();
      return {
        success: response.ok,
        data: text as unknown as T,
        statusCode: response.status,
      };
    }

    if (!response.ok) {
      return {
        success: false,
        error:
          extractErrorMessage(json) ||
          `Request failed with status ${response.status}`,
        statusCode: response.status,
      };
    }

    return {
      success: true,
      data: (json?.data !== undefined ? json.data : json) as T,
      ...(json?.meta !== undefined
        ? { meta: json.meta as Pagination & Record<string, unknown> }
        : {}),
      message: json?.message,
      statusCode: response.status,
    };
  } catch (err) {
    return {
      success: false,
      error:
        (err instanceof Error && err.message) ||
        "Network connectivity error. Is the backend server running?",
      statusCode: 0,
    };
  }
}

/**
 * Fetches an authenticated binary/blob resource (e.g. a private document stream)
 * using the stored Bearer token and automatic 401 refresh retry.
 */
export async function apiFetchBlob(
  endpoint: string,
  signal?: AbortSignal,
): Promise<Blob | null> {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const buildHeaders = () => {
    const headers = new Headers();
    const token = getStoredAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  };

  try {
    let response = await fetch(url, {
      credentials: "include",
      headers: buildHeaders(),
      signal,
    });

    if (response.status === 401) {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        // Rebuild headers with new access token
        const newHeaders = buildHeaders();
        response = await fetch(url, {
          credentials: "include",
          headers: newHeaders,
          signal,
        });
      }
    }

    if (!response.ok) {
      return null;
    }

    return await response.blob();
  } catch {
    return null;
  }
}

/**
 * Single in-flight token refresh shared by all concurrent 401 callers.
 *
 * The backend rotates refresh tokens and treats replay of an already-rotated
 * token as a reuse attack (revoking every session). Without coalescing, N
 * parallel requests that all hit a 401 would fire N parallel /auth/refresh
 * calls with the SAME refresh token; the first rotates it and the rest get
 * logged out. Sharing one promise means exactly one refresh per token.
 */
let refreshInFlight: Promise<boolean> | null = null;

function attemptTokenRefresh(): Promise<boolean> {
  if (refreshInFlight) {
    return refreshInFlight;
  }
  const promise = performTokenRefresh().finally(() => {
    refreshInFlight = null;
  });
  refreshInFlight = promise;
  return promise;
}

async function performTokenRefresh(): Promise<boolean> {
  const refreshToken = getStoredRefreshToken();

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(refreshToken ? { refreshToken } : {}),
    });

    if (res.ok) {
      const json = await res.json();
      const accessToken = json.data?.accessToken;
      const newRefreshToken = json.data?.refreshToken;
      if (accessToken) {
        // Keep the rotated refresh token; fall back to the current one if the
        // server did not issue a replacement.
        const stored = setStoredTokens(accessToken, newRefreshToken ?? refreshToken ?? undefined);
        if (!stored) {
          // Storage failed (quota exceeded, private browsing, etc.) — treat as refresh failure
          // to avoid inconsistent state where access token exists but refresh token doesn't.
          return false;
        }
        return true;
      }
      // Unexpected success payload: don't destroy an otherwise valid session.
      return false;
    }

    // Only wipe credentials on a DEFINITIVE auth rejection from /auth/refresh
    // (invalid / expired / revoked refresh token). Transient server errors and
    // network failures must NOT log the user out.
    if (res.status === 401 || res.status === 403) {
      // Don't clear credentials if a concurrent refresh already stored a newer token.
      if (!refreshToken || getStoredRefreshToken() === refreshToken) {
        clearStoredTokens();
      }
      return false;
    }

    return false;
  } catch {
    // Network/connectivity error: keep the session intact.
    return false;
  }
}
