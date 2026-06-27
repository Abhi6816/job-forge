import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThemeContext, type Theme, type ThemeContextValue } from "@/app/useTheme";

const STORAGE_KEY = "forge.theme";

function readInitialTheme(): Theme {
  if (typeof document === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    /* ignore */
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/**
 * Apply the theme by toggling the `dark` class on <html>. Called from inside
 * the view-transition callback so the DOM swap is what the browser snapshots.
 */
function applyTheme(next: Theme) {
  document.documentElement.classList.toggle("dark", next === "dark");
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
}

/**
 * Toggles the theme with a circular reveal that spreads from the click point.
 * - Uses the native View Transitions API where supported. The browser
 *   cross-fades old vs new snapshots while `clip-path` on the new snapshot
 *   animates from a 0-radius circle at (x,y) to a circle large enough to
 *   cover the farthest viewport corner — that's the spreading effect.
 * - Falls back to a CSS-animated overlay for browsers without it.
 *
 * The theme is committed to the DOM inside the transition callback, so the
 * visual transition is between palettes, not a hard swap.
 */
async function performReveal(
  next: Theme,
  origin: { x: number; y: number },
  prefersReducedMotion: boolean,
): Promise<void> {
  if (prefersReducedMotion) {
    applyTheme(next);
    return;
  }

  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  // Radius needed to cover the farthest corner from the click point.
  const cx = origin.x;
  const cy = origin.y;
  const maxX = Math.max(cx, window.innerWidth - cx);
  const maxY = Math.max(cy, window.innerHeight - cy);
  const radius = Math.hypot(maxX, maxY);

  if (typeof doc.startViewTransition === "function") {
    document.documentElement.style.setProperty("--reveal-x", `${cx}px`);
    document.documentElement.style.setProperty("--reveal-y", `${cy}px`);
    document.documentElement.style.setProperty("--reveal-r", `${radius}px`);

    const transition = doc.startViewTransition(() => {
      applyTheme(next);
    });
    try {
      await transition.finished;
    } catch {
      /* finished can reject if interrupted; theme is already applied */
    }
    return;
  }

  // CSS-overlay fallback.
  const overlay = document.createElement("div");
  overlay.className = "theme-reveal-overlay";
  overlay.style.setProperty("--reveal-x", `${cx}px`);
  overlay.style.setProperty("--reveal-y", `${cy}px`);
  overlay.style.setProperty("--reveal-color", next === "dark" ? "#0b0d10" : "#fafaf7");
  document.body.appendChild(overlay);

  // Force a layout flush so the transition runs from the small initial state.
  void overlay.getBoundingClientRect();

  overlay.style.setProperty("--reveal-r", `${radius}px`);
  overlay.classList.add("theme-reveal-overlay--expand");

  await new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      overlay.removeEventListener("transitionend", finish);
      resolve();
    };
    overlay.addEventListener("transitionend", finish, { once: true });
    // Hard backstop in case transitionend never fires.
    window.setTimeout(finish, 800);
  });

  applyTheme(next);
  overlay.remove();
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);

  // Apply on mount in case the read happened before hydration finished.
  useEffect(() => {
    applyTheme(theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const themeRef = useRef(theme);
  themeRef.current = theme;

  const setTheme = useCallback((next: Theme) => {
    themeRef.current = next;
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback<ThemeContextValue["toggleTheme"]>((origin) => {
    const next: Theme = themeRef.current === "dark" ? "light" : "dark";

    // Default origin to the center of the viewport if the caller didn't pass
    // coordinates (e.g. hotkey or programmatic toggle).
    const ox = origin?.x ?? window.innerWidth / 2;
    const oy = origin?.y ?? window.innerHeight / 2;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Fire-and-forget: theme state updates as soon as applyTheme runs inside.
    void performReveal(next, { x: ox, y: oy }, reduce).then(() => {
      themeRef.current = next;
      setThemeState(next);
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, toggleTheme, setTheme }),
    [theme, toggleTheme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}