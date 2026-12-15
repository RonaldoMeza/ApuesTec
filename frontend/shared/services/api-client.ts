import type { AuthResponse } from "@/features/auth/types/auth.types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api/v1";

interface RequestOptions {
  method?: string;
  body?: unknown;
  /** Peticiones publicas: no envian token ni intentan renovar la sesion. */
  skipAuth?: boolean;
}

interface ApiResponseWrapper<T> {
  success: boolean;
  data: T | null;
  message?: string;
  error?: { code: string; message: string };
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

// El access token vive solo en memoria: un script inyectado no puede leerlo de
// localStorage. La sesion se recupera con la cookie HttpOnly del refresh token.
let accessToken: string | null = null;
let refreshInFlight: Promise<AuthResponse | null> | null = null;
let onSessionExpired: (() => void) | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

async function send<T>(path: string, options: RequestOptions) {
  const { method = "GET", body, skipAuth = false } = options;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (!skipAuth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "network error");
  }

  try {
    return { status: response.status, json: (await response.json()) as ApiResponseWrapper<T> };
  } catch {
    throw new ApiError(response.status, "BAD_RESPONSE", "invalid server response");
  }
}

/**
 * Renueva la sesion. El refresh token rota en cada uso, asi que las llamadas
 * simultaneas comparten una sola peticion, tambien entre pestanas (Web Locks).
 */
export function refreshSession(): Promise<AuthResponse | null> {
  if (!refreshInFlight) {
    const run = async (): Promise<AuthResponse | null> => {
      const { json } = await send<AuthResponse>("/auth/refresh", { method: "POST", skipAuth: true });
      accessToken = json.success && json.data ? json.data.accessToken : null;
      return json.success ? json.data : null;
    };
    // navigator.locks solo existe en contextos seguros (https o localhost).
    const locked: Promise<AuthResponse | null> =
      typeof navigator !== "undefined" && navigator.locks
        ? navigator.locks.request("apuestec-refresh", run).then((session) => session)
        : run();
    refreshInFlight = locked
      .catch(() => null)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let result = await send<T>(path, options);

  if (result.status === 401 && !options.skipAuth) {
    if (await refreshSession()) {
      result = await send<T>(path, options);
    } else {
      onSessionExpired?.();
    }
  }

  const { status, json } = result;
  if (!json.success) {
    throw new ApiError(status, json.error?.code || "UNKNOWN", json.error?.message || json.message || "server error");
  }
  return json.data as T;
}
