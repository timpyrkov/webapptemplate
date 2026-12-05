"use client";
/**
 * Demo state shared by the main panel (animation, playback) and the side panels (list, settings).
 * Time lives in its own context: it changes every frame, and only the canvas and the playback
 * bar need it, so the side panels do not re-render 60 times a second.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { useAnimationLoop } from "@/layout/lib/animation";
import { createStoredSettings } from "@/layout/lib/storedValue";
import { MAX_DAYS } from "./bodies";

export interface SimSettings { orbits: boolean; moons: boolean; labels: boolean; size: number }
export const DEFAULT_SETTINGS: SimSettings = { orbits: true, moons: true, labels: true, size: 1 };
export const DEFAULT_SPEED = 1000;  // ×1000: days per second
export const DEFAULT_ZOOM = 1;
/**
 * Free runs through the record after Play, as in dashboards-core: after this many the animation stops
 * at the start, so an unattended tab does not keep animating (and using CPU) for ever.
 */
export const LOOPS = 5;

const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);
/** View settings saved in this browser; playback, time and selection start fresh on every visit. */
const saved = createStoredSettings("demo", { ...DEFAULT_SETTINGS, speed: DEFAULT_SPEED, zoom: DEFAULT_ZOOM }, (v) => ({
  ...v, size: clamp(v.size, 0.5, 3), speed: clamp(v.speed, 1, 10000), zoom: clamp(v.zoom, 0.5, 12),
}));

interface SimCtx {
  playing: boolean; setPlaying: (p: boolean) => void; togglePlaying: () => void;
  speed: number; setSpeed: (s: number) => void;
  zoom: number; setZoom: (z: number) => void;
  selected: string | null; setSelected: (id: string | null) => void;
  settings: SimSettings; setSettings: (s: Partial<SimSettings>) => void;
  setTime: (days: number) => void;
  reset: () => void;
}
interface SimTime {
  /** Simulated days since the start. */
  days: number;
  /** Simulated days the last frame advanced (0 when paused or scrubbed): for motion blur. */
  frameDays: number;
}
const Ctx = createContext<SimCtx | null>(null);
const TimeCtx = createContext<SimTime>({ days: 0, frameDays: 0 });

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [playing, setPlaying] = useState(true);
  const stored = saved.use();
  const { speed, zoom } = stored;
  const settings = useMemo<SimSettings>(() => ({ orbits: stored.orbits, moons: stored.moons, labels: stored.labels, size: stored.size }),
    [stored.orbits, stored.moons, stored.labels, stored.size]);
  const [time, setTimeState] = useState<SimTime>({ days: 0, frameDays: 0 });
  const [selected, setSelected] = useState<string | null>(null);
  // the current time also lives in a ref, so a frame can count loops without side effects in a state updater
  const days = useRef(0);
  const loops = useRef(0);  // runs through the record since Play was pressed

  // Positions are exact functions of time, so a frame simply jumps to "now": no fixed steps needed.
  useAnimationLoop(({ dt }) => {
    const frameDays = dt * speed;
    let d = days.current + frameDays;
    if (d >= MAX_DAYS) {
      d %= MAX_DAYS;
      if (++loops.current >= LOOPS) { loops.current = 0; days.current = 0; setTimeState({ days: 0, frameDays: 0 }); setPlaying(false); return; }
    }
    days.current = d;
    setTimeState({ days: d, frameDays });
  }, playing);

  const togglePlaying = useCallback(() => setPlaying((p) => { if (!p) loops.current = 0; return !p; }), []);
  const setTime = useCallback((d: number) => {
    days.current = Math.min(Math.max(d, 0), MAX_DAYS);
    setTimeState({ days: days.current, frameDays: 0 });
  }, []);
  const setSettings = useCallback((s: Partial<SimSettings>) => saved.set(s), []);
  const setSpeed = useCallback((s: number) => saved.set({ speed: s }), []);
  const setZoom = useCallback((z: number) => saved.set({ zoom: z }), []);
  const reset = useCallback(() => { days.current = 0; loops.current = 0; setTimeState({ days: 0, frameDays: 0 }); saved.reset(); setSelected(null); }, []);

  const value = useMemo(() => ({
    playing, setPlaying, togglePlaying, speed, setSpeed, zoom, setZoom, selected, setSelected, settings, setSettings, setTime, reset,
  }), [playing, togglePlaying, speed, setSpeed, zoom, setZoom, selected, settings, setSettings, setTime, reset]);
  // a paused simulation has no motion to blur
  const timeValue = useMemo(() => (playing ? time : { days: time.days, frameDays: 0 }), [playing, time]);
  return <Ctx.Provider value={value}><TimeCtx.Provider value={timeValue}>{children}</TimeCtx.Provider></Ctx.Provider>;
}

export function useSimulation(): SimCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSimulation outside SimulationProvider");
  return c;
}

/** Simulated time; changes every frame while playing. */
export const useSimTime = () => useContext(TimeCtx);
