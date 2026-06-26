import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function LandingFooter() {
  return (
    <>
      <section
        className="relative overflow-hidden text-white"
        style={{ backgroundColor: "hsl(220 18% 11%)" }}
      >
        {/* Faint indigo glow, purely decorative */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[60%] -translate-x-1/2 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(closest-side, hsl(243 75% 58% / 0.6), transparent)" }}
        />
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-col items-start justify-between gap-8 px-6 py-16 lg:flex-row lg:items-center lg:px-10">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
              Forge · open beta
            </p>
            <h2 className="mt-3 text-[28px] font-semibold leading-tight tracking-tight text-white lg:text-[34px]">
              Stop managing the search. Start choosing.
            </h2>
            <p className="mt-3 text-[14px] text-white/70">
              Free during the open beta. No credit card.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/signup"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-white px-5 text-[14px] font-semibold text-[hsl(220_18%_11%)] shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_8px_24px_-12px_rgba(0,0,0,0.45)] hover:bg-white/90"
            >
              Get started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-11 items-center gap-2 rounded-md border border-white/25 px-5 text-[14px] font-medium text-white hover:bg-white/10"
            >
              I have an account
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-bg">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-start justify-between gap-4 px-6 py-8 text-[12px] text-ink-subtle lg:flex-row lg:items-center lg:px-10">
          <div className="flex items-center gap-2">
            <span className="grid h-5 w-5 place-items-center rounded bg-primary-bg text-[9px] font-bold text-primary-fg">
              F
            </span>
            <span>Forge</span>
            <span className="meta-dot" />
            <span>© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-5" />
        </div>
      </footer>
    </>
  );
}