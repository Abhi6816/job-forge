import { useLocation } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { useSession } from "@/features/auth/useSession";
import { useMemo } from "react";
import { greetingFor, localDate } from "@/lib/format";

const ROUTE_TITLE: Record<string, { title: string; eyebrow: string }> = {
  "/dashboard": { title: "Overview", eyebrow: "Workspace" },
  "/profile": { title: "Profile", eyebrow: "Workspace" },
  "/jobs": { title: "Job results", eyebrow: "Search" },
  "/recommendations": { title: "Recommendations", eyebrow: "Matches" },
};

export function Topbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { displayName } = useSession();
  const { pathname } = useLocation();
  const info = ROUTE_TITLE[pathname] ?? { title: "Forge", eyebrow: "Workspace" };

  const greeting = useMemo(() => greetingFor(), []);
  const today = useMemo(() => localDate(), []);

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
          aria-label="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-md border border-line bg-surface text-ink-muted hover:text-ink"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-brand" />
        </button>
      </div>
    </header>
  );
}