import { useLocation } from "react-router-dom";
import { Moon, Search, Sun } from "lucide-react";
import { useSession } from "@/features/auth/useSession";
import { useMemo, type MouseEvent } from "react";
import { greetingFor, localDate } from "@/lib/format";
import { useTheme } from "@/app/useTheme";
import { cn } from "@/lib/utils";

const ROUTE_TITLE: Record<string, { title: string; eyebrow: string }> = {
  "/dashboard": { title: "Overview", eyebrow: "Workspace" },
  "/profile": { title: "Profile", eyebrow: "Workspace" },
  "/jobs": { title: "Job results", eyebrow: "Search" },
  "/recommendations": { title: "Recommendations", eyebrow: "Matches" },
};

export function Topbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { displayName } = useSession();
  const { pathname } = useLocation();
  const { theme, toggleTheme } = useTheme();
  const info = ROUTE_TITLE[pathname] ?? { title: "Forge", eyebrow: "Workspace" };

  const greeting = useMemo(() => greetingFor(), []);
  const today = useMemo(() => localDate(), []);

  const onToggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    // Anchor the reveal at the toggle button so the wipe visibly originates
    // from where the user clicked.
    const rect = event.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center gap-4 px-6 lg:px-10">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
            {info.eyebrow} · {today}
          </p>
          <h1 className="truncate text-[17px] font-semibold tracking-tight">
            {greeting}
            {displayName ? `, ${displayName.split(" ")[0]}` : ""} ·{" "}
            <span className="text-ink-muted">{info.title}</span>
          </h1>
        </div>

        <button
          onClick={onOpenPalette}
          className="ml-auto flex h-9 min-w-[260px] items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm text-ink-subtle hover:border-line-strong hover:text-ink"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Jump to a job, page, or action…</span>
          <kbd className="rounded border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          className={cn(
            "relative grid h-9 w-9 place-items-center overflow-hidden rounded-md border border-line bg-surface text-ink-muted transition-colors",
            "hover:text-ink hover:border-line-strong",
          )}
        >
          {/* Crossfade between sun and moon so the icon itself feels alive */}
          <Sun
            className={cn(
              "absolute h-4 w-4 transition-all duration-300",
              theme === "dark"
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-50 opacity-0",
            )}
          />
          <Moon
            className={cn(
              "absolute h-4 w-4 transition-all duration-300",
              theme === "dark"
                ? "rotate-90 scale-50 opacity-0"
                : "rotate-0 scale-100 opacity-100",
            )}
          />
        </button>
      </div>
    </header>
  );
}