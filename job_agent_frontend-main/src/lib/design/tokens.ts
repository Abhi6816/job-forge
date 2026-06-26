/* Color & semantic tone maps.
   Tokens are CSS variables in globals.css; this file maps them to
   typed constants used by JS-only components (e.g. for hashing). */

export type ScoreTone = "high" | "mid" | "low";

export function scoreTone(score: number): ScoreTone {
  if (score >= 8) return "high";
  if (score >= 6) return "mid";
  return "low";
}

export const scoreToneLabel: Record<ScoreTone, string> = {
  high: "Strong match",
  mid: "Worth a look",
  low: "Stretch role",
};

/** Deterministic two-letter monogram + accent color for a company name. */
export function companySeed(name: string | undefined | null): {
  initials: string;
  hue: number;
} {
  const safe = (name || "").trim();
  const initials =
    safe
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "·";

  let hash = 0;
  for (let i = 0; i < safe.length; i++) hash = (hash * 31 + safe.charCodeAt(i)) | 0;
  const hue = Math.abs(hash) % 360;
  return { initials, hue };
}