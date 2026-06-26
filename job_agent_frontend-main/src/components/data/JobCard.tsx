import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { companySeed, scoreToneLabel } from "@/lib/design/tokens";
import { ScorePill } from "./ScorePill";
import type { Job } from "@/features/api/jobs";

type Props = {
  job: Job;
  rank?: number;
  showReason?: boolean;
  onSelect?: (job: Job) => void;
  onApply?: (job: Job) => void;
  variant?: "row" | "card";
};

export function JobCard({
  job,
  rank,
  showReason,
  onSelect,
  onApply,
  variant = "row",
}: Props) {
  const { initials, hue } = companySeed(job.company);
  const toneLabel = scoreToneLabel[
    job.score >= 8 ? "high" : job.score >= 6 ? "mid" : "low"
  ];

  const applied = !!job.applied;
  const top = (rank ?? 99) <= 3;

  if (variant === "card") {
    return (
      <div
        className={cn(
          "group relative flex h-full flex-col rounded-xl border border-line bg-surface p-5 hover-lift",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className="grid h-10 w-10 place-items-center rounded-md text-[13px] font-semibold text-white"
            style={{ background: `hsl(${hue} 60% 42%)` }}
            aria-hidden
          >
            {initials}
          </div>
          <ScorePill score={job.score} />
        </div>

        <div className="mt-4 flex-1">
          <h3 className="text-[15px] font-semibold leading-snug tracking-tight">
            {job.title}
          </h3>
          <p className="mt-0.5 text-[13px] text-ink-muted">{job.company}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-subtle">
            <span>{job.source || "Source"}</span>
            <span className="meta-dot" />
            <span className="font-medium text-ink-muted">{toneLabel}</span>
            {applied && (
              <>
                <span className="meta-dot" />
                <span className="inline-flex items-center gap-1 font-medium text-success">
                  <Check className="h-3 w-3" />
                  Applied
                </span>
              </>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            onClick={() => onSelect?.(job)}
            className="h-8 flex-1 rounded-md border border-line bg-surface px-3 text-[12px] font-medium hover:border-line-strong hover:text-ink"
          >
            View details
          </button>
          <button
            onClick={() => onApply?.(job)}
            className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-primary-bg px-3 text-[12px] font-medium text-primary-fg hover:opacity-90"
          >
            Apply <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex items-start gap-4 rounded-xl border border-line bg-surface px-5 py-4 hover-lift",
        top && "border-l-2 border-l-brand",
      )}
    >
      {rank != null && (
        <span className="hidden w-7 shrink-0 pt-1 font-mono text-[12px] font-medium text-ink-faint sm:block">
          {String(rank).padStart(2, "0")}
        </span>
      )}

      <div
        className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-[13px] font-semibold text-white"
        style={{ background: `hsl(${hue} 60% 42%)` }}
        aria-hidden
      >
        {initials}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3 className="text-[15px] font-semibold leading-tight tracking-tight">
            {job.title}
          </h3>
          <span className="text-[13px] text-ink-muted">{job.company}</span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-subtle">
          {job.source && <span>{job.source}</span>}
          {job.source && <span className="meta-dot" />}
          <span className="font-medium text-ink-muted">{toneLabel}</span>
          {applied && (
            <>
              <span className="meta-dot" />
              <span className="inline-flex items-center gap-1 font-medium text-success">
                <Check className="h-3 w-3" />
                Applied
              </span>
            </>
          )}
        </div>

        {showReason && (
          <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-ink-muted">
            {job.reason ||
              `Matches because of overlap between your profile and the role's core requirements.`}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col items-end gap-2">
        <ScorePill score={job.score} />
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onSelect?.(job)}
            className="h-8 rounded-md border border-line bg-surface px-3 text-[12px] font-medium hover:border-line-strong hover:text-ink"
          >
            Details
          </button>
          <button
            onClick={() => onApply?.(job)}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-primary-bg px-3 text-[12px] font-medium text-primary-fg hover:opacity-90"
          >
            Apply
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** Skeleton used in lists while data loads. */
export function JobCardSkeleton({ variant = "row" }: { variant?: "row" | "card" }) {
  if (variant === "card") {
    return (
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-start justify-between">
          <div className="h-10 w-10 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-6 w-16 animate-pulse rounded-md bg-surface-muted" />
        </div>
        <div className="mt-4 space-y-2">
          <div className="h-4 w-2/3 animate-pulse rounded bg-surface-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-surface-muted" />
        </div>
        <div className="mt-5 flex gap-2">
          <div className="h-8 flex-1 animate-pulse rounded-md bg-surface-muted" />
          <div className="h-8 w-16 animate-pulse rounded-md bg-surface-muted" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex items-start gap-4 rounded-xl border border-line bg-surface px-5 py-4">
      <div className="h-11 w-11 animate-pulse rounded-md bg-surface-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-1/2 animate-pulse rounded bg-surface-muted" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-surface-muted" />
      </div>
      <div className="h-6 w-16 animate-pulse rounded-md bg-surface-muted" />
    </div>
  );
}

// Suppress unused import warning if Link isn't used directly here.
void Link;