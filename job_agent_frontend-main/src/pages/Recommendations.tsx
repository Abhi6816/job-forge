import { useEffect, useState } from "react";
import { Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { useRecommendations } from "@/features/api/recommendations";
import { useGenerateDocuments, useJobDetail, useMarkApplied, type Job } from "@/features/api/jobs";
import { recordActivity } from "@/features/activity/log";
import { JobCard, JobCardSkeleton } from "@/components/data/JobCard";
import { JobDetailDrawer } from "@/components/data/JobDetailDrawer";
import { EmptyState } from "@/components/data/EmptyState";
import { Button } from "@/components/ui/button";

export default function Recommendations() {
  const { data: items = [], isLoading, error } = useRecommendations();
  const generate = useGenerateDocuments();
  const markApplied = useMarkApplied();

  const [selected, setSelected] = useState<Job | null>(null);
  const detail = useJobDetail(selected?.id ?? null);

  // Keep the drawer in sync with the latest data (so generated docs show up)
  useEffect(() => {
    if (!selected) return;
    const next = items.find((i) => i.id === selected.id);
    if (next && JSON.stringify(next) !== JSON.stringify(selected)) {
      setSelected(next);
    }
  }, [items, selected]);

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

  return (
    <div className="space-y-6">
      <header className="border-b border-line pb-5">
        <p className="text-eyebrow">Recommendations</p>
        <h2 className="mt-2 text-[28px] font-semibold leading-tight tracking-tight">
          Roles ranked against your profile
        </h2>
        <p className="mt-1.5 max-w-xl text-[13px] text-ink-muted">
          Forge looks at every session you have run and pulls the highest-scoring roles back
          here. The top three are highlighted.
        </p>
      </header>

      {isLoading ? (
        <div className="grid gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<Star className="h-5 w-5" />}
          title="Couldn't load recommendations"
          description="Make sure the backend is running, then refresh."
          action={
            <Button
              variant="outline"
              className="h-9 rounded-md text-[12px]"
              onClick={() => window.location.reload()}
            >
              Refresh
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-5 w-5" />}
          title="No recommendations yet"
          description="Run a search and Forge will start surfacing ranked roles here."
          action={
            <Button asChild className="h-9 rounded-md bg-primary-bg text-[12px] font-medium text-primary-fg hover:opacity-90">
              <a href="/dashboard">Run a search</a>
            </Button>
          }
        />
      ) : (
        <ol className="grid gap-3">
          {items.map((job, i) => (
            <li key={job.id}>
              <JobCard
                job={job}
                rank={i + 1}
                showReason
                onSelect={(j) => {
                  recordActivity({ kind: "viewed", label: `Opened ${j.title}`, detail: j.company });
                  setSelected(j);
                }}
                onApply={onApply}
              />
            </li>
          ))}
        </ol>
      )}

      <JobDetailDrawer
        job={detail.data ?? selected}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        onGenerate={onGenerate}
        onApply={onApply}
        generating={generate.isPending}
      />
    </div>
  );
}
