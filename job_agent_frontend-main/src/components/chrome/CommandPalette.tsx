import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  FileSearch,
  LayoutDashboard,
  Search as SearchIcon,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useHotkey } from "@/hooks/useHotkey";
import { pop } from "@/lib/design/motion";

type Action = {
  id: string;
  label: string;
  hint?: string;
  icon: typeof LayoutDashboard;
  to: string;
  group: "Go to" | "Actions";
};

const ACTIONS: Action[] = [
  { id: "go-dashboard", label: "Overview", hint: "⌘1", icon: LayoutDashboard, to: "/dashboard", group: "Go to" },
  { id: "go-profile", label: "Profile", hint: "⌘2", icon: User, to: "/profile", group: "Go to" },
  { id: "go-jobs", label: "Job results", hint: "⌘3", icon: FileSearch, to: "/jobs", group: "Go to" },
  { id: "go-recs", label: "Recommendations", hint: "⌘4", icon: Star, to: "/recommendations", group: "Go to" },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Listen for global "open palette" event (sidebar quick-find button)
  useEffect(() => {
    function handler() {
      onOpenChange(true);
    }
    window.addEventListener("forge:open-palette", handler);
    return () => window.removeEventListener("forge:open-palette", handler);
  }, [onOpenChange]);

  // ⌘K opens / closes
  useHotkey("mod+k", () => onOpenChange(!open));
  useHotkey("escape", () => onOpenChange(false));

  // Focus on open
  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      setQuery("");
      setHighlight(0);
      return () => clearTimeout(t);
    }
  }, [open]);

  const results = useMemo<Action[]>(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? ACTIONS.filter((a) => a.label.toLowerCase().includes(q))
      : ACTIONS;
    return filtered.slice(0, 8);
  }, [query]);

  useEffect(() => {
    setHighlight(0);
  }, [query]);

  function run(action: Action) {
    navigate(action.to);
    onOpenChange(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const a = results[highlight];
      if (a) run(a);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            variants={pop}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full max-w-[560px] overflow-hidden rounded-xl border border-line bg-surface shadow-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-line px-4">
              <SearchIcon className="h-4 w-4 text-ink-subtle" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Type to search jobs, pages, or actions…"
                className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-subtle"
              />
              <kbd className="rounded border border-line bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono text-ink-subtle">
                esc
              </kbd>
            </div>

            <div className="max-h-[60vh] overflow-auto p-2">
              {results.length === 0 ? (
                <div className="grid place-items-center px-6 py-12 text-center">
                  <Compass className="h-6 w-6 text-ink-faint" />
                  <p className="mt-3 text-sm font-medium">No matches</p>
                  <p className="mt-1 text-xs text-ink-subtle">
                    Try “dashboard”, “profile”, “jobs”.
                  </p>
                </div>
              ) : (
                <ul role="listbox" className="flex flex-col gap-0.5">
                  {results.map((a, i) => {
                    const active = i === highlight;
                    return (
                      <li key={a.id}>
                        <button
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setHighlight(i)}
                          onClick={() => run(a)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                            active ? "bg-surface-muted text-ink" : "text-ink-muted",
                          )}
                        >
                          <span
                            className={cn(
                              "grid h-7 w-7 place-items-center rounded-md border",
                              active
                                ? "border-primary-bg bg-primary-bg text-primary-fg"
                                : "border-line bg-surface text-ink-muted",
                            )}
                          >
                            <a.icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="flex-1 font-medium">{a.label}</span>
                          <span className="text-xs text-ink-subtle">{a.group}</span>
                          {a.hint && (
                            <kbd className="rounded border border-line bg-surface px-1.5 py-0.5 text-[10px] font-mono text-ink-subtle">
                              {a.hint}
                            </kbd>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-surface-muted px-4 py-2 text-[11px] text-ink-subtle">
              <span className="flex items-center gap-2">
                <Sparkles className="h-3 w-3" />
                Forge quick find
              </span>
              <span className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-line bg-surface px-1 py-px font-mono">
                    ↑
                  </kbd>
                  <kbd className="rounded border border-line bg-surface px-1 py-px font-mono">
                    ↓
                  </kbd>
                  to navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="rounded border border-line bg-surface px-1 py-px font-mono">
                    ↵
                  </kbd>
                  to open
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}