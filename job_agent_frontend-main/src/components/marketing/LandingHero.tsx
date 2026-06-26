import { Link, Navigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useSession } from "@/features/auth/useSession";
import { HeroPreview } from "./HeroPreview";

export function LandingHero() {
  const { user, loading } = useSession();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <section className="relative overflow-hidden">
      {/* Subtle background pattern */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,hsl(var(--brand)/0.06),transparent_70%)]"
        aria-hidden
      />

      <nav className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between px-6 py-6 lg:px-10">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary-bg text-primary-fg">
            <span className="text-[13px] font-bold">F</span>
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Forge</span>
        </Link>

        <div className="hidden items-center gap-7 text-[13px] text-ink-muted md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#features" className="hover:text-ink">Features</a>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="rounded-md border border-line bg-surface px-3 py-1.5 text-[13px] font-medium hover:border-line-strong"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary-bg px-3 py-1.5 text-[13px] font-medium text-primary-fg hover:opacity-90"
          >
            Get started
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      <div className="relative z-10 mx-auto grid w-full max-w-[1320px] gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1.1fr_1fr] lg:px-10 lg:pt-24">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted">
            <Sparkles className="h-3 w-3 text-brand" />
            v1.4 · Tailored resumes in under a minute
          </span>

          <h1 className="mt-6 text-display font-bold tracking-tight text-ink">
            The career agent that actually ships applications.
          </h1>

          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-muted">
            Forge searches roles across the sources that matter, scores each one against your
            profile, and drafts tailored resumes and cover letters — so you can spend your
            hour choosing, not writing.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-primary-bg px-4 text-[14px] font-medium text-primary-fg hover:opacity-90"
            >
              Start free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-surface px-4 text-[14px] font-medium hover:border-line-strong"
            >
              See how it works
            </a>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {[
              { v: "23", l: "sources" },
              { v: "11m", l: "avg search → apply" },
              { v: "3.4×", l: "more replies" },
            ].map((s) => (
              <div key={s.l} className="bg-surface px-4 py-3">
                <dt className="font-mono text-[20px] font-semibold tabular-nums">{s.v}</dt>
                <dd className="text-[11px] uppercase tracking-[0.12em] text-ink-subtle">
                  {s.l}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <HeroPreview />
          {/* Decorative offset card */}
          <div
            className="absolute -right-3 -top-3 hidden h-full w-full rounded-xl border border-line bg-surface/60 blur-[2px] lg:block"
            aria-hidden
          />
        </div>
      </div>
    </section>
  );
}