/** Tiny date / number formatters used across the app. */

const relativeFmt = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const UNITS: { unit: Intl.RelativeTimeFormatUnit; ms: number }[] = [
  { unit: "year", ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: "month", ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: "week", ms: 7 * 24 * 60 * 60 * 1000 },
  { unit: "day", ms: 24 * 60 * 60 * 1000 },
  { unit: "hour", ms: 60 * 60 * 1000 },
  { unit: "minute", ms: 60 * 1000 },
  { unit: "second", ms: 1000 },
];

export function timeAgo(input: string | number | Date | null | undefined): string {
  if (!input) return "—";
  const date = input instanceof Date ? input : new Date(input);
  const diff = date.getTime() - Date.now();

  for (const { unit, ms } of UNITS) {
    if (Math.abs(diff) >= ms || unit === "second") {
      return relativeFmt.format(Math.round(diff / ms), unit);
    }
  }
  return "just now";
}

const numFmt = new Intl.NumberFormat("en");
export const formatNumber = (n: number | null | undefined): string =>
  n == null ? "—" : numFmt.format(n);

const compactFmt = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
export const formatCompact = (n: number | null | undefined): string =>
  n == null ? "—" : compactFmt.format(n);

export function greetingFor(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "Up late";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function localTime(date = new Date()): string {
  return date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
}

export function localDate(date = new Date()): string {
  return date.toLocaleDateString("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}