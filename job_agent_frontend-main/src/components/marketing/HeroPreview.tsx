import { ScorePill } from "@/components/data/ScorePill";

/**
 * Hand-built, animated-feeling product preview for the hero.
 * Pure SVG/HTML so it stays sharp at any zoom and is themeable.
 */
export function HeroPreview() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-3">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-line bg-surface-muted px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-warn/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-success/60" />
          </div>
          <p className="font-mono text-[11px] text-ink-subtle">forge.app / overview</p>
          <span className="w-10" />
        </div>

        <div className="grid grid-cols-[160px_1fr]">
          {/* Mini sidebar */}
          <aside className="border-r border-line bg-surface-muted px-3 py-4">
            <div className="flex items-center gap-1.5">
              <span className="grid h-5 w-5 place-items-center rounded bg-primary-bg text-[9px] font-bold text-primary-fg">
                F
              </span>
              <span className="text-[11px] font-semibold tracking-tight">Forge</span>
            </div>
            <div className="mt-5 space-y-1">
              {["Overview", "Profile", "Jobs", "Recommendations"].map((label, i) => (
                <div
                  key={label}
                  className={
                    "flex h-6 items-center rounded px-1.5 text-[10px] font-medium " +
                    (i === 0
                      ? "bg-primary-bg text-primary-fg"
                      : "text-ink-muted")
                  }
                >
                  {label}
                </div>
              ))}
            </div>
            <div className="mt-6 rounded border border-line bg-surface px-2 py-2">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-ink-subtle">
                Agent
              </p>
              <p className="mt-1 text-[9px] text-ink-muted">Online · scraping</p>
            </div>
          </aside>

          {/* Main */}
          <div className="px-4 py-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                  Pipeline
                </p>
                <p className="mt-1 text-[12px] font-semibold">Strong matches</p>
              </div>
              <span className="rounded bg-success-soft px-1.5 py-0.5 text-[8px] font-medium text-success">
                Live
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {[
                { c: "TS", title: "Senior ML Engineer", company: "Anthropic", score: 9.2, color: "hsl(28 60% 42%)" },
                { c: "VB", title: "Founding Engineer", company: "Vercel", score: 8.6, color: "hsl(220 60% 42%)" },
                { c: "OP", title: "AI Product Engineer", company: "OpenAI", score: 8.1, color: "hsl(150 50% 36%)" },
                { c: "RG", title: "Staff Engineer", company: "Replicate", score: 7.4, color: "hsl(280 50% 42%)" },
              ].map((row, i) => (
                <div
                  key={row.title}
                  className="flex items-center gap-2 rounded border border-line bg-surface px-2.5 py-2"
                >
                  <span
                    className="grid h-6 w-6 place-items-center rounded text-[9px] font-semibold text-white"
                    style={{ background: row.color }}
                  >
                    {row.c}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-semibold leading-tight">
                      {row.title}
                    </p>
                    <p className="truncate text-[9px] text-ink-muted">
                      {row.company}
                    </p>
                  </div>
                  <ScorePill score={row.score} className="!px-1.5 !py-0.5 !text-[9px]" />
                </div>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {[
                { v: "47", l: "matched" },
                { v: "12", l: "applied" },
                { v: "8.3", l: "avg" },
              ].map((s) => (
                <div key={s.l} className="rounded border border-line bg-surface px-2 py-1.5">
                  <p className="font-mono text-[12px] font-semibold leading-none">{s.v}</p>
                  <p className="mt-0.5 text-[8px] uppercase tracking-wider text-ink-subtle">
                    {s.l}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}