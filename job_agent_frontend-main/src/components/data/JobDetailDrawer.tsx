import { ArrowUpRight, Building2, Calendar, ExternalLink, FileText, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScorePill } from "./ScorePill";
import { CopyableText } from "./CopyableText";
import { companySeed, scoreToneLabel } from "@/lib/design/tokens";
import type { Job } from "@/features/api/jobs";

type Props = {
  job: Job | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate?: (job: Job) => void;
  onApply?: (job: Job) => void;
  generating?: boolean;
};

export function JobDetailDrawer({
  job,
  open,
  onOpenChange,
  onGenerate,
  onApply,
  generating,
}: Props) {
  const { initials, hue } = companySeed(job?.company);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[520px]"
      >
        {job && (
          <>
            <SheetHeader className="border-b border-line px-6 pb-5 pt-6">
              <div className="flex items-start gap-3">
                <div
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-[13px] font-semibold text-white"
                  style={{ background: `hsl(${hue} 60% 42%)` }}
                  aria-hidden
                >
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <SheetTitle className="text-[18px] leading-tight">
                    {job.title}
                  </SheetTitle>
                  <SheetDescription className="mt-0.5 flex items-center gap-1.5 text-[13px]">
                    <Building2 className="h-3.5 w-3.5" />
                    {job.company}
                    {job.source && (
                      <>
                        <span className="mx-1 text-ink-faint">·</span>
                        <span>{job.source}</span>
                      </>
                    )}
                  </SheetDescription>
                </div>
                <ScorePill score={job.score} />
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted">
                <span className="font-medium text-ink">
                  {scoreToneLabel[
                    job.score >= 8 ? "high" : job.score >= 6 ? "mid" : "low"
                  ]}
                </span>
                {job.applied && (
                  <span className="inline-flex items-center gap-1 font-medium text-success">
                    Applied
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-ink-subtle" />
                  {new Date(job.created_at ?? Date.now()).toLocaleDateString()}
                </span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="space-y-7">
                {job.reason && (
                  <section>
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      Why this matches
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-ink">
                      {job.reason}
                    </p>
                  </section>
                )}

                <Document
                  icon={FileText}
                  title="Tailored resume"
                  subtitle="Adapted to this role's keywords."
                  value={job.tailored_resume}
                  onGenerate={() => onGenerate?.(job)}
                  generating={generating}
                />

                <Document
                  icon={Sparkles}
                  title="Cover letter"
                  subtitle="Drafted from your profile and the role."
                  value={job.cover_letter}
                  onGenerate={() => onGenerate?.(job)}
                  generating={generating}
                />
              </div>
            </div>

            <div className="border-t border-line bg-surface px-6 py-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onApply?.(job)}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-primary-bg text-[13px] font-medium text-primary-fg hover:opacity-90"
                >
                  Apply on {job.source || "site"}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <a
                  href={job.link ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-3 text-[13px] font-medium hover:border-line-strong"
                >
                  <ExternalLink className="h-4 w-4" />
                  Listing
                </a>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Document({
  icon: Icon,
  title,
  subtitle,
  value,
  onGenerate,
  generating,
}: {
  icon: typeof FileText;
  title: string;
  subtitle: string;
  value?: string | null;
  onGenerate?: () => void;
  generating?: boolean;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-[13px] font-semibold">
            <Icon className="h-4 w-4 text-ink-subtle" />
            {title}
          </h3>
          <p className="mt-0.5 text-[12px] text-ink-subtle">{subtitle}</p>
        </div>
        {value ? (
          <CopyableText value={value} label="Copy" />
        ) : (
          <button
            type="button"
            onClick={onGenerate}
            disabled={generating}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-[12px] font-medium hover:border-line-strong hover:text-ink disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {generating ? "Working…" : "Generate"}
          </button>
        )}
      </div>

      {value ? (
        <div className="mt-3 max-h-[280px] overflow-auto rounded-md border border-line bg-surface-muted px-4 py-3 scrollbar-thin">
          <pre className="prose-doc whitespace-pre-wrap font-sans text-[13px] leading-relaxed">
            {value}
          </pre>
        </div>
      ) : (
        <div className="mt-3 grid place-items-center rounded-md border border-dashed border-line bg-surface px-4 py-7 text-center">
          <p className="text-[12px] text-ink-subtle">
            Not generated yet — click Generate to draft one.
          </p>
        </div>
      )}
    </section>
  );
}