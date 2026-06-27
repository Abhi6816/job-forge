/**
 * Typed fetch wrapper. Replaces ad-hoc `fetch(...)` calls in the old api.ts.
 * Reads the API base from VITE_API_URL (already configured in .env).
 *
 * Every request automatically attaches the current Supabase access token as
 * `Authorization: Bearer <jwt>` so the backend can identify the caller and
 * scope every query to that user's rows.
 */

import { supabase } from "@/lib/supabase";

export const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/+$/,
  "",
);

export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;
  constructor(status: number, message: string, detail?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

async function parse(res: Response): Promise<unknown> {
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) return res.json();
  const text = await res.text();
  return text || null;
}

function extractMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const d = (payload as { detail: unknown }).detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d) && d.length) return String(d[0]);
  }
  return fallback;
}

/**
 * Resolve the current Supabase access token (if any). If the user isn't
 * signed in we return an empty object so the backend 401s — that's better
 * than throwing on the client.
 */
async function authHeaders(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      return { Authorization: `Bearer ${data.session.access_token}` };
    }
  } catch {
    /* ignore — return empty headers below */
  }
  return {};
}

export type RequestInitJson = Omit<RequestInit, "body"> & { body?: unknown };

export async function request<T>(path: string, init: RequestInitJson = {}): Promise<T> {
  const { body, headers, ...rest } = init;
  const auth = await authHeaders();

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...auth,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = await parse(res);

  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(payload, res.statusText), payload);
  }

  return payload as T;
}

export async function upload<T>(path: string, formData: FormData): Promise<T> {
  const auth = await authHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: auth,
    body: formData,
  });
  const payload = await parse(res);
  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(payload, res.statusText), payload);
  }
  return payload as T;
}

export { API_BASE as apiBase };