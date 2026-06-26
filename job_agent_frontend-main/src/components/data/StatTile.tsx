import { cn } from "@/lib/utils";
import { type ReactNode } from "react";

type Props = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  delta?: { value: string; positive?: boolean };
  className?: string;
  emphasis?: "default" | "brand";
};

export function StatTile({ label, value, hint, delta, className, emphasis = "default" }: Props) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-surface px-5 py-5",
        emphasis === "brand" && "border-l-2 border-l-brand bg-brand-soft/30",
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          {label}
        </p>
        {delta && (
          <span
            className={cn(
              "font-mono text-[11px] font-medium tabular-nums",
              delta.positive ? "text-success" : "text-ink-subtle",
            )}
          >
            {delta.value}
          </span>
        )}
      </div>
      <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-tight text-ink tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-2 text-[12px] text-ink-muted">{hint}</p>}
    </div>
  );
}