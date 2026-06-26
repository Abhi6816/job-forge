import { useEffect, useRef } from "react";

type Options = {
  /** Prevent default when handler fires. Default true. */
  preventDefault?: boolean;
  /** When true, the listener ignores the keypress if an editable element has focus. */
  ignoreInputs?: boolean;
};

function isEditable(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (el.isContentEditable) return true;
  return false;
}

/**
 * Bind a global keyboard shortcut. Matches against KeyboardEvent.key.
 * Modifier keys may be combined with "+" (e.g. "mod+k" → ⌘K on mac, Ctrl+K elsewhere).
 */
export function useHotkey(combo: string, handler: (e: KeyboardEvent) => void, opts: Options = {}) {
  const { preventDefault = true, ignoreInputs = true } = opts;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const parts = combo.toLowerCase().split("+");
    const key = parts[parts.length - 1];
    const wantsMod = parts.includes("mod") || parts.includes("cmd") || parts.includes("ctrl");
    const wantsShift = parts.includes("shift");
    const wantsAlt = parts.includes("alt") || parts.includes("option");

    function onKeyDown(e: KeyboardEvent) {
      const isMac = navigator.platform.toLowerCase().includes("mac");
      const mod = isMac ? e.metaKey : e.ctrlKey;

      if (wantsMod !== mod) return;
      if (wantsShift !== e.shiftKey) return;
      if (wantsAlt !== e.altKey) return;

      if (e.key.toLowerCase() !== key) return;

      if (ignoreInputs && isEditable(e.target)) return;

      if (preventDefault) e.preventDefault();
      handlerRef.current(e);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo, preventDefault, ignoreInputs]);
}