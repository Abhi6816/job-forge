import { cn } from "@/lib/utils";
import { scoreTone } from "@/lib/design/tokens";

const TONE: Record<string, { bg: string; text: string; ring: string }> = {
  high: {
    bg: "bg-score-high-soft",
    text: "text-score-high",
    ring: "ring-score-high/30",
  },
  mid: {
    bg: "bg-score-mid-soft",
    text: "text-score-mid",
    ring: "ring-score-mid/30",
  },
  low: {
    bg: "bg-score-low-soft",
    text: "text-score-low",
    ring: "ring-score-low/20",
  },
};

export function ScorePill({
  score,
  className,
  showLabel,
}: {
  score: number;
  className?: string;
  showLabel?: boolean;
}) {
  const tone = TONE[scoreTone(score)];
  const label =
    score >= 8 ? "Strong" : score >= 6 ? "Match" : "Stretch";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-semibold tabular-nums ring-1 ring-inset",
        tone.bg,
        tone.text,
        tone.ring,
        className,
      )}
      aria-label={`Match score ${score} out of 10`}
    >
      <span className="font-mono">{score.toFixed(1)}</span>
      <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">
        / 10
      </span>
      {showLabel && (
        <span className="ml-1 hidden text-[10px] font-medium uppercase tracking-wider opacity-80 sm:inline">
          {label}
        </span>
      )}
    </span>
  );
}