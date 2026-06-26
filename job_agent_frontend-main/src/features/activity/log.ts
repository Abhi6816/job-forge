/**
 * useActivityLog — small client-side event log persisted to localStorage.
 * Used by the dashboard timeline. Honest about being local-only;
 * no fake backend events.
 */
import { useCallback, useEffect, useState } from "react";

export type ActivityKind =
  | "search"
  | "applied"
  | "generated"
  | "viewed"
  | "profile_saved"
  | "resume_uploaded";

export type ActivityEvent = {
  id: string;
  kind: ActivityKind;
  label: string;
  detail?: string;
  at: number; // unix ms
};

const KEY = "forge.activity.v1";
const MAX = 30;

function read(): ActivityEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as ActivityEvent[];
  } catch {
    return [];
  }
}

function write(events: ActivityEvent[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(events.slice(0, MAX)));
}

let listeners: Array<(e: ActivityEvent[]) => void> = [];

function emit(events: ActivityEvent[]) {
  for (const fn of listeners) fn(events);
}

export function recordActivity(input: Omit<ActivityEvent, "id" | "at">) {
  const events = read();
  const evt: ActivityEvent = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : String(Date.now() + Math.random()),
    at: Date.now(),
    ...input,
  };
  const next = [evt, ...events].slice(0, MAX);
  write(next);
  emit(next);
}

export function clearActivity() {
  write([]);
  emit([]);
}

export function useActivityLog(): {
  events: ActivityEvent[];
  record: typeof recordActivity;
  clear: () => void;
} {
  const [events, setEvents] = useState<ActivityEvent[]>(() => read());

  useEffect(() => {
    const fn = (next: ActivityEvent[]) => setEvents(next);
    listeners.push(fn);
    return () => {
      listeners = listeners.filter((l) => l !== fn);
    };
  }, []);

  const record = useCallback(recordActivity, []);
  const clear = useCallback(clearActivity, []);

  return { events, record, clear };
}