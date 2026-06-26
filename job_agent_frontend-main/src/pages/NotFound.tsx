import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function NotFound() {
  const location = useLocation();

  useEffect(() => {
    console.warn("404:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="grid min-h-screen place-items-center bg-bg px-6 py-12 text-ink">
      <div className="max-w-md text-center">
        <MissingIllustration />
        <p className="mt-6 font-mono text-[12px] font-medium uppercase tracking-[0.18em] text-ink-subtle">
          404
        </p>
        <h1 className="mt-2 text-[26px] font-semibold tracking-tight">
          That page isn't here.
        </h1>
        <p className="mt-2 text-[14px] text-ink-muted">
          The link may be broken, or the page may have moved. Try heading home.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-10 items-center rounded-md bg-primary-bg px-4 text-[13px] font-medium text-primary-fg hover:opacity-90"
        >
          Back to Forge
        </Link>
      </div>
    </main>
  );
}

function MissingIllustration() {
  return (
    <svg
      width="180"
      height="120"
      viewBox="0 0 180 120"
      fill="none"
      className="mx-auto"
      aria-hidden
    >
      <rect
        x="20"
        y="30"
        width="120"
        height="80"
        rx="8"
        fill="hsl(var(--surface))"
        stroke="hsl(var(--line))"
      />
      <rect
        x="32"
        y="46"
        width="60"
        height="6"
        rx="3"
        fill="hsl(var(--line))"
      />
      <rect x="32" y="60" width="80" height="4" rx="2" fill="hsl(var(--line))" />
      <rect x="32" y="70" width="50" height="4" rx="2" fill="hsl(var(--line))" />
      <rect x="32" y="84" width="96" height="14" rx="4" fill="hsl(var(--surface-muted))" />
      <circle cx="148" cy="36" r="14" fill="hsl(var(--brand-soft))" />
      <path
        d="M142 36h12M148 30v12"
        stroke="hsl(var(--brand))"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}