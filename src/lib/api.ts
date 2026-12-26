import { authClient } from "./auth-client";
import type { ApiResponse } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

let cachedToken: { value: string; expiresAt: number } | null = null;

export function clearCachedJwt(): void {
  cachedToken = null;
}

async function getJwtToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.value;
  }

  try {
    const res = await authClient.token();
    const token = res?.data?.token ?? null;
    if (token) {
      // Cache for 10 minutes to minimize round-trips to /api/auth/token
      cachedToken = {
        value: token,
        expiresAt: Date.now() + 10 * 60 * 1000,
      };
    }
    return token;
  } catch {
    return null;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  auth?: boolean;
  body?: unknown;
}

export class ApiClientError extends Error {
  status: number;
  details?: { field: string; message: string }[];

  constructor(
    message: string,
    status: number,
    details?: { field: string; message: string }[],
  ) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { auth = false, body, headers: extraHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(extraHeaders as Record<string, string> | undefined),
  };

  if (auth) {
    const token = await getJwtToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await fetch(url, {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  // If JWT expired/invalidated on server, retry once with a fresh token
  if (auth && response.status === 401 && cachedToken) {
    cachedToken = null;
    const freshToken = await getJwtToken();
    if (freshToken) {
      headers.Authorization = `Bearer ${freshToken}`;
      const retry = await fetch(url, {
        ...rest,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
      const retryJson = (await retry.json().catch(() => ({}))) as ApiResponse<T>;
      if (!retry.ok) {
        throw new ApiClientError(
          retryJson.message || "Request failed",
          retry.status,
          retryJson.details,
        );
      }
      return retryJson;
    }
  }

  const json = (await response.json().catch(() => ({}))) as ApiResponse<T>;
  if (!response.ok) {
    throw new ApiClientError(json.message || "Something went wrong", response.status, json.details);
  }

  return json;
}
