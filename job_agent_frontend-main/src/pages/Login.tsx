import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/features/auth/useSession";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
  const { user, loading, signInWithGoogle } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <Loader2 className="h-5 w-5 animate-spin text-ink-subtle" />
      </div>
    );
  }
  if (user) return <Navigate to={from} replace />;

  function validate(): boolean {
    const e: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email.";
    if (password.length < 6) e.password = "At least 6 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }
    toast.success("Signed in");
    navigate(from, { replace: true });
  }

  async function onGoogle() {
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.error((err as Error).message ?? "Couldn't start Google sign-in.");
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-1 bg-bg text-ink lg:grid-cols-[1fr_1fr]">
      {/* Form */}
      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[360px]">
          <Link to="/" className="mb-10 inline-flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-primary-bg text-[11px] font-bold text-primary-fg">
              F
            </span>
            <span className="text-[13px] font-semibold tracking-tight">Forge</span>
          </Link>

          <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
            Sign in to Forge
          </h1>
          <p className="mt-2 text-[13px] text-ink-muted">
            New here?{" "}
            <Link to="/signup" className="font-medium text-ink underline-offset-2 hover:underline">
              Create an account
            </Link>
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                placeholder="you@work.com"
                className="h-10"
              />
              {errors.email && (
                <p className="text-[11px] font-medium text-danger">{errors.email}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-[11px] text-ink-subtle hover:text-ink">
                  Forgot?
                </a>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                placeholder="••••••••"
                className="h-10"
              />
              {errors.password && (
                <p className="text-[11px] font-medium text-danger">{errors.password}</p>
              )}
            </div>
            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded-md bg-primary-bg text-[13px] font-medium text-primary-fg hover:opacity-90"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  Sign in
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-ink-subtle">
              or
            </span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={onGoogle}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-line bg-surface text-[13px] font-medium hover:border-line-strong"
          >
            <GoogleMark />
            Continue with Google
          </button>
        </div>
      </section>

      {/* Value panel */}
      <aside className="relative hidden overflow-hidden border-l border-line bg-surface lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_70%_10%,hsl(var(--brand)/0.07),transparent_70%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="max-w-md">
            <p className="text-eyebrow">What you get</p>
            <h2 className="mt-4 text-[34px] font-semibold leading-[1.1] tracking-tight">
              A focused workspace for the messy middle of a job search.
            </h2>
          </div>

          <ul className="space-y-6">
            <ValueRow
              n="01"
              title="Search 23 sources at once"
              body="Forge scrapes Greenhouse, Lever, Ashby, Remotive, ArbeitNow, and curated startup feeds in one pass."
            />
            <ValueRow
              n="02"
              title="Score every match in plain language"
              body="Each role gets a 1–10 score with the reasoning, so you know why something surfaced."
            />
            <ValueRow
              n="03"
              title="Tailored resume + cover letter in a click"
              body="Generated against the actual job description. Copy or download."
            />
            <ValueRow
              n="04"
              title="Track without the spreadsheet"
              body="New · Viewed · Tailored · Applied · Replied — one click moves a role forward."
            />
          </ul>

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {[
              { v: "47", l: "avg matches / search" },
              { v: "11m", l: "search → apply" },
              { v: "3.4×", l: "more replies" },
            ].map((s) => (
              <div key={s.l} className="bg-surface px-4 py-3">
                <p className="font-mono text-[18px] font-semibold tabular-nums">{s.v}</p>
                <p className="text-[10px] uppercase tracking-wider text-ink-subtle">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}

function ValueRow({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="grid grid-cols-[40px_1fr] gap-4">
      <span className="font-mono text-[13px] font-medium text-ink-subtle">{n}</span>
      <div>
        <h3 className="text-[15px] font-semibold">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{body}</p>
      </div>
    </li>
  );
}

function GoogleMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.94h5.5c-.24 1.36-1.66 4-5.5 4-3.3 0-6-2.74-6-6.14S8.7 5.86 12 5.86c1.9 0 3.16.8 3.88 1.5l2.64-2.56C16.86 3.4 14.66 2.5 12 2.5 6.86 2.5 2.66 6.7 2.66 12s4.2 9.5 9.34 9.5c5.4 0 8.98-3.8 8.98-9.14 0-.6-.06-1.06-.14-1.5H12z"
      />
    </svg>
  );
}