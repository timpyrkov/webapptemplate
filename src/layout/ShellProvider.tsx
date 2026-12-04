"use client";
/**
 * Layout state: which side panels are open, and whether the About dialog or the Settings
 * menu is showing. Panel choices are remembered per browser.
 */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore,
  type ReactNode, type RefObject,
} from "react";
import { createStoredValue, storageKey } from "@/layout/lib/storedValue";
import { PANELS } from "./panelWidths";

interface Panels { left: boolean; right: boolean }

/** The user's own open/closed choice for docked collapsible panels; null until they toggle one. */
const chosenPanels = createStoredValue<Panels | null>(storageKey("panels"), (raw) => {
  try {
    const saved = JSON.parse(raw ?? "null") as Panels | null;
    if (saved && typeof saved.left === "boolean" && typeof saved.right === "boolean") return saved;
  } catch { /* ignore */ }
  return null;
}, null);

interface ShellCtx {
  panels: Panels;
  /** True for a panel that floats over the content at this width instead of taking a column. */
  floating: Panels;
  /** True where the header shows a toggle: collapsible panels, and fixed ones while they float. */
  toggleable: Panels;
  togglePanel: (side: keyof Panels) => void;
  /** Close any floating panel (after a navigation, or a tap outside it). */
  closeFloating: () => void;
  aboutOpen: boolean;
  setAboutOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}
const Ctx = createContext<ShellCtx | null>(null);

/** Live `matchMedia` result; true on the server, where there is no screen. */
function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => { const m = window.matchMedia(query); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); },
    () => window.matchMedia(query).matches,
    () => true,
  );
}

export function ShellProvider({ children }: { children: ReactNode }) {
  // A panel is a column when there is room (right panel from 1100 px, left panel from 720 px)
  // and floats over the content otherwise. Column choices are remembered per browser; floating
  // panels always start closed, so a desktop choice never covers a phone screen.
  const wide = useMedia("(min-width: 1100px)");
  const medium = useMedia("(min-width: 720px)");
  const floating = useMemo(() => ({ left: !medium, right: !wide }), [medium, wide]);
  const chosen = chosenPanels.use();
  const [overlay, setOverlay] = useState<Panels>({ left: false, right: false });
  const panels = useMemo(() => {
    const open = (side: keyof Panels) => {
      const { mode } = PANELS[side];
      if (mode === "none") return false;
      if (floating[side]) return overlay[side];
      return mode === "fixed" || (chosen?.[side] ?? true);
    };
    return { left: open("left"), right: open("right") };
  }, [floating, overlay, chosen]);
  const toggleable = useMemo(() => {
    const can = (side: keyof Panels) => PANELS[side].mode === "collapsible" || (PANELS[side].mode === "fixed" && floating[side]);
    return { left: can("left"), right: can("right") };
  }, [floating]);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const set = useCallback((side: keyof Panels, open: boolean) => {
    if (!toggleable[side]) return;
    if (floating[side]) {
      // one floating panel at a time
      setOverlay(open ? { left: false, right: false, [side]: true } : { left: false, right: false });
      return;
    }
    chosenPanels.write(JSON.stringify({ left: chosen?.left ?? true, right: chosen?.right ?? true, [side]: open }));
  }, [floating, toggleable, chosen]);
  const togglePanel = useCallback((side: keyof Panels) => set(side, !panels[side]), [set, panels]);
  const closeFloating = useCallback(() => setOverlay({ left: false, right: false }), []);

  const value = useMemo(() => ({
    panels, floating, toggleable, togglePanel, closeFloating, aboutOpen, setAboutOpen, settingsOpen, setSettingsOpen,
  }), [panels, floating, toggleable, togglePanel, closeFloating, aboutOpen, settingsOpen]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useShell(): ShellCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShell outside ShellProvider");
  return c;
}

/** Calls `onClose` on a click outside `ref` or on Escape, while `active`. */
export function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close.current(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [ref, active]);
}
