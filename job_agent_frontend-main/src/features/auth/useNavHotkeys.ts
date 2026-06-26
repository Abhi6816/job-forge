import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ROUTES: Record<string, string> = {
  "1": "/dashboard",
  "2": "/profile",
  "3": "/jobs",
  "4": "/recommendations",
};

/** Bind ⌘/Ctrl + 1..4 to primary routes. Mounted once inside the AppShell. */
export function useNavHotkeys() {
  const navigate = useNavigate();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isMac = navigator.platform.toLowerCase().includes("mac");
      if (!(isMac ? e.metaKey : e.ctrlKey)) return;
      const route = ROUTES[e.key];
      if (route) {
        e.preventDefault();
        navigate(route);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);
}