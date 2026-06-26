import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/features/auth/useSession";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignUp() {
  const { user, loading } = useSession();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <Loader2 className="h-5 w-5 animate-spin text-ink-subtle" />
      </div>
    );
  }
  if (user) return <Navigate to="/dashboard" replace />;

  function validate(): boolean {
    const e: typeof errors = {};
    if (name.trim().length < 2) e.name = "Tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email.";
    if (password.length < 6) e.password = "At least 6 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: window.location.origin + "/dashboard",
      },
    });
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Account created. Check your email to confirm.");
    navigate("/login");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-6 py-12 text-ink">
      <div className="w-full max-w-[360px]">
        <Link to="/" className="mb-10 inline-flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary-bg text-[11px] font-bold text-primary-fg">
            F
          </span>
          <span className="text-[13px] font-semibold tracking-tight">Forge</span>
        </Link>

        <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
          Create your Forge account
        </h1>
        <p className="mt-2 text-[13px] text-ink-muted">
          Already have one?{" "}
          <Link to="/login" className="font-medium text-ink underline-offset-2 hover:underline">
            Sign in
          </Link>
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={!!errors.name}
              placeholder="Alex Morgan"
              className="h-10"
            />
            {errors.name && (
              <p className="text-[11px] font-medium text-danger">{errors.name}</p>
            )}
          </div>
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
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              placeholder="At least 6 characters"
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
                Create account
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <p className="pt-2 text-[11px] leading-relaxed text-ink-subtle">
            By creating an account you agree to our Terms and acknowledge our Privacy
            policy. We never sell your data.
          </p>
        </form>
      </div>
    </main>
  );
}