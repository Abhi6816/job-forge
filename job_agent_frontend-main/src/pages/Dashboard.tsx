import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, FileText, Loader2, Play, Search, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStats } from "@/features/api/stats";
import { useRecommendations } from "@/features/api/recommendations";
import { useRunSearch } from "@/features/api/jobs";
import { useActivityLog } from "@/features/activity/log";
import { recordActivity } from "@/features/activity/log";
import { useSession } from "@/features/auth/useSession";
import { StatTile } from "@/components/data/StatTile";
import { JobCard, JobCardSkeleton } from "@/components/data/JobCard";
import { ScorePill } from "@/components/data/ScorePill";
import { EmptyState } from "@/components/data/EmptyState";
import { timeAgo, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const STAGES = [
  { label: "Reading profile" },
  { label: "Scraping sources" },
  { label: "Scoring matches" },
  { label: "Building recommendations" },
];

export default function Dashboard() {
  const { displayName } = useSession();
  const navigate = useNavigate();
  const stats = useStats();
  const recs = useRecommendations();
  const search = useRunSearch();
  const activity = useActivityLog();
  const [stage, setStage] = useState(0);

  async function runSearch() {
    setStage(0);
    try {
      // Tick the progress strip while the request is in-flight.
      const tick = setInterval(() => {
        setStage((s) => Math.min(s + 1, STAGES.length - 1));
      }, 900);

      const data = await search.mutateAsync();
      clearInterval(tick);

      recordActivity({
        kind: "search",
        label: "Ran a job search",
        detail: `Session ${data.session_id.slice(0, 8)}`,
      });
      toast.success("Search complete", {
        description: "Opening results…",
        action: {
          label: "View",
          onClick: () => navigate(`/jobs?session=${data.session_id}`),
        },
      });
      navigate(`/jobs?session=${data.session_id}`);
    } catch {
      toast.error("Search failed — make sure the backend is running.");
    } finally {
      setStage(0);
    }
  }

  const topRecs = recs.data?.slice(0, 3) ?? [];

  return (
    <div className="space-y-10">
      {/* Greeting + search CTA */}
      <section className="grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-eyebrow">Overview · {new Date().toLocaleDateString("en", { weekday: "long" })}</p>
          <h2 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-tight lg:text-[40px]">
            {displayName ? `${displayName.split(" ")[0]},` : "Welcome."}{" "}
            <span className="text-ink-muted">ready to find the next one?</span>
          </h2>
          <p className="mt-3 max-w-lg text-[14px] leading-relaxed text-ink-muted">
            Run a search across the sources that matter, or pick up where you left off below.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Quick action
              </p>
              <h3 className="mt-1.5 text-[16px] font-semibold">Run a fresh search</h3>
              <p className="mt-1 text-[12px] text-ink-muted">
                Scrapes, scores, and prepares recommendations.
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-md bg-primary-bg text-primary-fg">
              <Search className="h-4 w-4" />
            </span>
          </div>

          <Button
            onClick={runSearch}
            disabled={search.isPending}
            className="mt-4 h-10 w-full rounded-md bg-primary-bg text-[13px] font-medium text-primary-fg hover:opacity-90"
          >
            {search.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Searching…
              </>
            ) : (
              <>
                <Play className="mr-1.5 h-3.5 w-3.5 fill-current" />
                Start search
              </>
            )}
          </Button>

          {search.isPending && (
            <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STAGES.map((s, i) => {
                const done = i < stage;
                const active = i === stage;
                return (
                  <li
                    key={s.label}
                    className={cn(
                      "flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-[11px]",
                      done
                        ? "border-success/30 bg-success-soft text-success"
                        : active
                        ? "border-brand/30 bg-brand-soft text-brand-strong"
                        : "border-line bg-surface-muted text-ink-subtle",
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        done
                          ? "bg-success"
                          : active
                          ? "bg-brand"
                          : "bg-ink-faint",
                      )}
                    />
                    {s.label}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid gap-4 md:grid-cols-3">
        <StatTile
          label="Matches"
          value={stats.data ? formatNumber(stats.data.jobs_matched) : "—"}
          hint="Roles scored 7 or higher"
          delta={
            stats.data
              ? { value: `${formatNumber(stats.data.jobs_matched)} total`, positive: true }
              : undefined
          }
          emphasis="brand"
        />
        <StatTile
          label="Applications"
          value={stats.data ? formatNumber(stats.data.applications) : "—"}
          hint="Marked as applied in Forge"
        />
        <StatTile
          label="Avg match"
          value={
            stats.data?.avg_ai_score != null ? `${stats.data.avg_ai_score.toFixed(1)}` : "—"
          }
          hint="Across all sessions"
          delta={
            stats.data?.avg_ai_score != null
              ? { value: `${stats.data.avg_ai_score.toFixed(1)} / 10`, positive: stats.data.avg_ai_score >= 7 }
              : undefined
          }
        />
      </section>

      {/* Top recommendations + Quick actions */}
      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-xl border border-line bg-surface">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Top matches
              </p>
              <h3 className="mt-1 text-[15px] font-semibold">Roles you should look at first</h3>
            </div>
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-ink-muted hover:text-ink"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </header>

          <div className="p-5">
            {recs.isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <JobCardSkeleton key={i} />
                ))}
              </div>
            ) : topRecs.length === 0 ? (
              <EmptyState
                icon={<Sparkles className="h-5 w-5" />}
                title="No matches yet"
                description="Run a search to start seeing ranked roles here. Forge needs a profile first."
                action={
                  <Button asChild className="h-9 rounded-md bg-primary-bg text-[12px] font-medium text-primary-fg hover:opacity-90">
                    <Link to="/profile">Set up your profile</Link>
                  </Button>
                }
              />
            ) : (
              <ul className="space-y-3">
                {topRecs.map((job, i) => (
                  <li key={job.id}>
                    <JobCard
                      job={job}
                      rank={i + 1}
                      showReason
                      onSelect={(j) => navigate(`/jobs?session=&focus=${j.id}`)}
                      onApply={(j) => {
                        recordActivity({
                          kind: "applied",
                          label: `Applied to ${j.title}`,
                          detail: j.company,
                        });
                        window.open(j.link ?? "#", "_blank", "noopener,noreferrer");
                      }}
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Quick actions
            </p>
            <ul className="mt-3 space-y-1">
              <QuickAction
                to="/profile"
                icon={FileText}
                title="Edit profile"
                subtitle="Skills, target role, resume source"
              />
              <QuickAction
                to="/recommendations"
                icon={Star}
                title="Review matches"
                subtitle="Top-scored roles, ranked"
              />
              <QuickAction
                to="/jobs"
                icon={Search}
                title="Browse all jobs"
                subtitle="From your latest session"
              />
            </ul>
          </div>

          <div className="rounded-xl border border-line bg-surface">
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Recent activity
              </p>
              {activity.events.length > 0 && (
                <button
                  onClick={activity.clear}
                  className="text-[11px] text-ink-subtle hover:text-ink"
                >
                  Clear
                </button>
              )}
            </header>
            {activity.events.length === 0 ? (
              <div className="px-5 py-6 text-center text-[12px] text-ink-subtle">
                Nothing yet — your searches, applications, and document generations will land
                here.
              </div>
            ) : (
              <ol className="px-5 py-3">
                {activity.events.slice(0, 8).map((e, i) => (
                  <li key={e.id} className="relative pl-5 pb-3 last:pb-0">
                    <span className="absolute left-[7px] top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
                    {i < activity.events.length - 1 && (
                      <span
                        className="absolute left-[10px] top-3 h-[calc(100%-8px)] w-px bg-line"
                        aria-hidden
                      />
                    )}
                    <p className="text-[13px] font-medium leading-tight">{e.label}</p>
                    <p className="mt-0.5 text-[11px] text-ink-subtle">
                      {timeAgo(e.at)}
                      {e.detail ? ` · ${e.detail}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function QuickAction({
  to,
  icon: Icon,
  title,
  subtitle,
}: {
  to: string;
  icon: typeof FileText;
  title: string;
  subtitle: string;
}) {
  return (
    <li>
      <Link
        to={to}
        className="group flex items-center gap-3 rounded-md px-2 py-2.5 hover:bg-surface-muted"
      >
        <span className="grid h-8 w-8 place-items-center rounded-md border border-line bg-surface text-ink-muted group-hover:text-ink">
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{title}</span>
          <span className="block truncate text-[11px] text-ink-subtle">{subtitle}</span>
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-ink-subtle opacity-0 transition group-hover:opacity-100" />
      </Link>
    </li>
  );
}

// Suppress unused import (used only for type)
void ScorePill;