import { Link, useLocation } from "react-router-dom";
import {
  Briefcase,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  Sparkles,
  Star,
  Sun,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useSession } from "@/features/auth/useSession";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  hint?: string;
};

const NAV: NavItem[] = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, hint: "⌘1" },
  { to: "/profile", label: "Profile", icon: User, hint: "⌘2" },
  { to: "/jobs", label: "Jobs", icon: Search, hint: "⌘3" },
  { to: "/recommendations", label: "Recommendations", icon: Star, hint: "⌘4" },
];

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const location = useLocation();
  const { user, signOut } = useSession();
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      window.localStorage.setItem("forge.theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  const name =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split("@")[0] ||
    "You";

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 md:flex",
        collapsed ? "w-[68px]" : "w-[240px]",
      )}
      aria-label="Primary"
    >
      <div className="flex h-full flex-col">
        {/* Brand */}
        <div className="flex items-center gap-2 px-4 pb-2 pt-5">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-md text-ink"
            aria-label="Forge home"
          >
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary-bg text-primary-fg">
              <Briefcase className="h-4 w-4" />
            </span>
            {!collapsed && (
              <span className="text-[15px] font-semibold tracking-tight">Forge</span>
            )}
          </Link>
        </div>

        {/* Status */}
        {!collapsed && (
          <div className="mx-4 mt-2 rounded-md border border-line bg-surface-muted px-3 py-2.5">
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
              </span>
              Agent online
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Ready to search, score, and ship applications.
            </p>
          </div>
        )}

        {/* Nav */}
        <nav className="mt-6 flex-1 px-3" aria-label="Sections">
          {!collapsed && (
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
              Workspace
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {NAV.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to !== "/dashboard" && location.pathname.startsWith(item.to));
              const link = (
                <Link
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary-bg text-primary-fg"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                  {!collapsed && item.hint && (
                    <kbd className="hidden rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-mono text-ink-subtle lg:inline-block">
                      {item.hint}
                    </kbd>
                  )}
                </Link>
              );
              return (
                <li key={item.to}>
                  {collapsed ? (
                    <Tooltip>
                      <TooltipTrigger asChild>{link}</TooltipTrigger>
                      <TooltipContent side="right" sideOffset={8}>
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    link
                  )}
                </li>
              );
            })}
          </ul>

          {!collapsed && (
            <>
              <p className="mt-6 px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-faint">
                Shortcuts
              </p>
              <button
                onClick={() => window.dispatchEvent(new CustomEvent("forge:open-palette"))}
                className="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-ink-muted hover:bg-surface-muted hover:text-ink"
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                <span className="flex-1 text-left">Quick find</span>
                <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-mono text-ink-subtle">
                  ⌘K
                </kbd>
              </button>
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="border-t border-line px-3 py-3">
          {!collapsed && user && (
            <div className="mb-2 flex items-center gap-2 rounded-md px-2 py-2">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand-strong">
                {name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium leading-tight">{name}</p>
                <p className="truncate text-[11px] text-ink-subtle">{user.email}</p>
              </div>
            </div>
          )}

          <div className={cn("flex items-center gap-1", collapsed ? "flex-col" : "")}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setDark((d) => !d)}
                  aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
                  className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{dark ? "Light" : "Dark"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={signOut}
                  aria-label="Sign out"
                  className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-danger-soft hover:text-danger"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Sign out</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onToggle}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  className="grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink"
                >
                  {collapsed ? (
                    <ChevronsRight className="h-4 w-4" />
                  ) : (
                    <ChevronsLeft className="h-4 w-4" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {collapsed ? "Expand" : "Collapse"}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </aside>
  );
}