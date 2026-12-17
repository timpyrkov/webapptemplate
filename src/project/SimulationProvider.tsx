"use client";
/**
 * Demo state shared by the main panel and the side panels (list, settings). The time, the speed and
 * Play come from the layout's animation bar (src/layout/playback): here it only learns what the record is.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createStoredSettings } from "@/layout/lib/storedValue";
import { PlaybackProvider, usePlayback } from "@/layout/playback";
import { MAX_DAYS, YEAR } from "./bodies";

export interface SimSettings { orbits: boolean; moons: boolean; labels: boolean; size: number }
export const DEFAULT_SETTINGS: SimSettings = { orbits: true, moons: true, labels: true, size: 1 };
export const DEFAULT_ZOOM = 1;
const SPEED = { min: 1, max: 10000, start: 1000 };  // days per second
/** Every New Year is a reset: the day count starts again. */
const newYear = (k: number) => k * YEAR;

const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);
/** View settings saved in this browser; the selection starts fresh on every visit. */
const saved = createStoredSettings("demo", { ...DEFAULT_SETTINGS, zoom: DEFAULT_ZOOM }, (v) => ({
  ...v, size: clamp(v.size, 0.5, 3), zoom: clamp(v.zoom, 0.5, 12),
}));

interface SimCtx {
  zoom: number; setZoom: (z: number) => void;
  selected: string | null; setSelected: (id: string | null) => void;
  settings: SimSettings; setSettings: (s: Partial<SimSettings>) => void;
  reset: () => void;
}
const Ctx = createContext<SimCtx | null>(null);

export function SimulationProvider({ children }: { children: ReactNode }) {
  return (
    <PlaybackProvider length={MAX_DAYS} resets={newYear} lead={1} speed={SPEED}>
      <ViewProvider>{children}</ViewProvider>
    </PlaybackProvider>
  );
}

function ViewProvider({ children }: { children: ReactNode }) {
  const { reset: resetPlayback } = usePlayback();
  const stored = saved.use();
  const { zoom } = stored;
  const settings = useMemo<SimSettings>(() => ({ orbits: stored.orbits, moons: stored.moons, labels: stored.labels, size: stored.size }),
    [stored.orbits, stored.moons, stored.labels, stored.size]);
  const [selected, setSelected] = useState<string | null>(null);
  const setSettings = useCallback((s: Partial<SimSettings>) => saved.set(s), []);
  const setZoom = useCallback((z: number) => saved.set({ zoom: z }), []);
  const reset = useCallback(() => { resetPlayback(); saved.reset(); setSelected(null); }, [resetPlayback]);

  const value = useMemo(() => ({ zoom, setZoom, selected, setSelected, settings, setSettings, reset }),
    [zoom, setZoom, selected, settings, setSettings, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSimulation(): SimCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSimulation outside SimulationProvider");
  return c;
}
