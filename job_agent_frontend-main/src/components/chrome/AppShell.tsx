import { type ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { useSession } from "@/features/auth/useSession";
import { useNavHotkeys } from "@/features/auth/useNavHotkeys";

export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading } = useSession();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useNavHotkeys();

  // Persist collapsed preference
  useEffect(() => {
    const saved = window.localStorage.getItem("forge.sidebar.collapsed");
    if (saved === "1") setCollapsed(true);
  }, []);
  useEffect(() => {
    window.localStorage.setItem("forge.sidebar.collapsed", collapsed ? "1" : "0");
  }, [collapsed]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-brand" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-bg text-ink">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} />
        <main className="min-h-0 flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1320px] px-6 py-8 lg:px-10 lg:py-10">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
}