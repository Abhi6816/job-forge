import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpDown, Filter, Search as SearchIcon, X } from "lucide-react";
import { toast } from "sonner";
import { useJobs, useJobDetail, useGenerateDocuments, useMarkApplied, type Job } from "@/features/api/jobs";
import { recordActivity } from "@/features/activity/log";
import { JobCard, JobCardSkeleton } from "@/components/data/JobCard";
import { JobDetailDrawer } from "@/components/data/JobDetailDrawer";
import { EmptyState } from "@/components/data/EmptyState";
import { Button } from "@/components/ui/button";

type SortKey = "score" | "newest";
type StatusFilter = "all" | "applied" | "new";

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const sessionId = params.get("session");
  const focusId = params.get("focus");

  const { data: jobs = [], isLoading } = useJobs(sessionId);
  const generate = useGenerateDocuments();
  const markApplied = useMarkApplied();

  // Filters (URL-synced via simple key=value on session)
  const [scoreMin, setScoreMin] = useState<number>(0);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [source, setSource] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("score");
  const [selected, setSelected] = useState<Job | null>(null);
  const [query, setQuery] = useState("");

  const detail = useJobDetail(selected?.id ?? null);

  // When `focus` query param is set, open the drawer
  useEffect(() => {
    if (!focusId || jobs.length === 0) return;
    const j = jobs.find((x) => x.id === focusId);
    if (j) setSelected(j);
  }, [focusId, jobs]);

  const sources = useMemo(() => {
    const set = new Set<string>();
    jobs.forEach((j) => j.source && set.add(j.source));
    return Array.from(set).sort();
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = jobs.filter((j) => {
      if (j.score < scoreMin) return false;
      if (source !== "all" && j.source !== source) return false;
      if (status === "applied" && !j.applied) return false;
      if (status === "new" && j.applied) return false;
      if (q && !(j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q)))
        return false;
      return true;
    });
    const sorted = [...list].sort((a, b) =>
      sort === "score" ? b.score - a.score : (b.created_at ?? "").localeCompare(a.created_at ?? ""),
    );
    return sorted;
  }, [jobs, scoreMin, source, status, sort, query]);

  async function onApply(job: Job) {
    recordActivity({ kind: "applied", label: `Applied to ${job.title}`, detail: job.company });
    markApplied.mutate(job.id);
    window.open(job.link ?? "#", "_blank", "noopener,noreferrer");
    toast.success("Opened application page", {
      description: `${job.title} · ${job.company}`,
    });
  }

  async function onGenerate(job: Job) {
    recordActivity({
      kind: "generated",
      label: `Generated documents for ${job.title}`,
      detail: job.company,
    });
    try {
      await generate.mutateAsync(job.id);
      toast.success("Documents ready");
    } catch {
      toast.error("Couldn't generate — please try again.");
    }
  }

  if (!sessionId) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <EmptyState
          icon={<SearchIcon className="h-5 w-5" />}
          title="No active search session"
          description="Run a search from the dashboard to populate this page with scored roles."
          action={
            <Button asChild className="h-9 rounded-md bg-primary-bg text-[12px] font-medium text-primary-fg hover:opacity-90">
              <Link to="/dashboard">Go to dashboard</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-eyebrow">Search results</p>
          <h2 className="mt-2 text-[28px] font-semibold leading-tight tracking-tight">
            {isLoading ? "Loading…" : `${filtered.length} of ${jobs.length} roles`}
          </h2>
          <p className="mt-1 text-[13px] text-ink-muted">
            Session <span className="font-mono">{sessionId.slice(0, 8)}</span> · Sorted by{" "}
            {sort === "score" ? "match score" : "most recent"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title or company"
              className="h-9 w-[260px] rounded-md border border-line bg-surface pl-8 pr-3 text-[13px] outline-none placeholder:text-ink-subtle focus:border-line-strong"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-subtle hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <SortMenu sort={sort} onChange={setSort} />
        </div>
      </header>

      {/* Two-pane */}
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Filter rail */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <FilterCard title="Score">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-ink-muted">Minimum</span>
                <span className="font-mono font-medium tabular-nums">{scoreMin.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={scoreMin}
                onChange={(e) => setScoreMin(Number(e.target.value))}
                className="w-full accent-ink"
              />
            </div>
          </FilterCard>

          <FilterCard title="Status">
            <div className="grid gap-1">
              {(
                [
                  { v: "all", label: "All roles" },
                  { v: "new", label: "Not applied" },
                  { v: "applied", label: "Applied" },
                ] as { v: StatusFilter; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.v}
                  onClick={() => setStatus(opt.v)}
                  className={
                    "rounded-md px-2.5 py-1.5 text-left text-[13px] transition " +
                    (status === opt.v
                      ? "bg-primary-bg text-primary-fg"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink")
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </FilterCard>

          {sources.length > 0 && (
            <FilterCard title="Source">
              <div className="grid gap-1">
                <button
                  onClick={() => setSource("all")}
                  className={
                    "rounded-md px-2.5 py-1.5 text-left text-[13px] transition " +
                    (source === "all"
                      ? "bg-primary-bg text-primary-fg"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink")
                  }
                >
                  All sources
                </button>
                {sources.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSource(s)}
                    className={
                      "flex items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition " +
                      (source === s
                        ? "bg-primary-bg text-primary-fg"
                        : "text-ink-muted hover:bg-surface-muted hover:text-ink")
                    }
                  >
                    {s}
                    <span
                      className={
                        "font-mono text-[11px] " +
                        (source === s ? "text-bg/70" : "text-ink-subtle")
                      }
                    >
                      {jobs.filter((j) => j.source === s).length}
                    </span>
                  </button>
                ))}
              </div>
            </FilterCard>
          )}

          <button
            onClick={() => {
              setScoreMin(0);
              setStatus("all");
              setSource("all");
              setQuery("");
            }}
            className="text-[12px] text-ink-subtle underline-offset-2 hover:text-ink hover:underline"
          >
            Reset filters
          </button>
        </aside>

        {/* List */}
        <section>
          {isLoading ? (
            <div className="grid gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Filter className="h-5 w-5" />}
              title="No roles match your filters"
              description="Try lowering the score threshold or clearing your filters."
              action={
                <Button
                  onClick={() => {
                    setScoreMin(0);
                    setStatus("all");
                    setSource("all");
                    setQuery("");
                  }}
                  variant="outline"
                  className="h-9 rounded-md text-[12px]"
                >
                  Reset filters
                </Button>
              }
            />
          ) : (
            <ul className="grid gap-3">
              {filtered.map((job) => (
                <li key={job.id}>
                  <JobCard
                    job={job}
                    onSelect={(j) => {
                      recordActivity({
                        kind: "viewed",
                        label: `Opened ${j.title}`,
                        detail: j.company,
                      });
                      setSelected(j);
                    }}
                    onApply={onApply}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <JobDetailDrawer
        job={detail.data ?? selected}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            if (focusId) {
              const next = new URLSearchParams(params);
              next.delete("focus");
              setParams(next, { replace: true });
            }
          }
        }}
        onGenerate={onGenerate}
        onApply={onApply}
        generating={generate.isPending}
      />

    </div>
  );
}

function FilterCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-surface">
      <header className="border-b border-line px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          {title}
        </p>
      </header>
      <div className="p-3">{children}</div>
    </div>
  );
}

function SortMenu({ sort, onChange }: { sort: SortKey; onChange: (s: SortKey) => void }) {
  return (
    <div className="relative">
      <select
        value={sort}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="h-9 appearance-none rounded-md border border-line bg-surface pl-9 pr-8 text-[13px] font-medium outline-none focus:border-line-strong"
      >
        <option value="score">Best match</option>
        <option value="newest">Most recent</option>
      </select>
      <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
    </div>
  );
}