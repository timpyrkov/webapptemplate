"use client";
/**
 * The animation bar: back / play-pause / forward, time bar, speed. Space toggles play.
 *
 * A project wraps its content in <PlaybackProvider> (what the record is) and puts <PlaybackBar>
 * under its drawing (what the bar shows). The drawing reads the moment from usePlaybackTime().
 *
 * The unit of time is the project's own (days, hours, ...): ×1 is one unit per second. Time
 * advances by real elapsed time × speed, so when a screen cannot show every step the motion
 * skips frames and keeps its speed (see src/layout/lib/animation.ts).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button, Slider } from "@/controls";
import { useI18n } from "@/i18n/I18nProvider";
import { useAnimationLoop } from "@/layout/lib/animation";
import { createStoredSettings } from "@/layout/lib/storedValue";
import "./playback.css";

/* ── The clock ───────────────────────────────────────────────────────── */

export interface PlaybackOptions {
  /** Length of the record, in your units of time. */
  length: number;
  /** Moments of reset: a list, or a function giving the moment of reset number k = 1, 2, 3, ... */
  resets: number[] | ((k: number) => number);
  /** Back and forward land this long before a reset, so that the reset itself is seen. */
  lead: number;
  /** Range of the speed slider in units per second, and the speed of a first visit. */
  speed: { min: number; max: number; start: number };
  /**
   * Free runs through the record after Play (default 5): after this many the animation stops at the
   * start, so an unattended tab does not keep animating (and using CPU) for ever.
   */
  loops?: number;
}
interface Playback {
  playing: boolean; togglePlaying: () => void;
  speed: number; setSpeed: (s: number) => void;
  /** Move to a moment of the record; the play state is kept. */
  setTime: (t: number) => void;
  /** Back (-1) or forward (1): to just before the previous or the next reset. */
  jump: (dir: -1 | 1) => void;
  /** Back to the start of the record and to the starting speed. */
  reset: () => void;
  length: number;
  range: PlaybackOptions["speed"];
}
interface PlaybackTime {
  /** The moment shown, in your units since the start of the record. */
  time: number;
  /** How much time the last frame covered (0 when paused or moved by hand): for motion blur. */
  step: number;
}
const Ctx = createContext<Playback | null>(null);
/** Apart from the rest, as it changes every frame: only what reads it re-renders 60 times a second. */
const TimeCtx = createContext<PlaybackTime>({ time: 0, step: 0 });

const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);

/** Where back and forward land: `lead` before each reset of the record, in order. */
function landingPoints(length: number, resets: PlaybackOptions["resets"], lead: number): number[] {
  let list: number[] = [];
  if (typeof resets === "function") {
    for (let k = 1, r = resets(1); r <= length && !(r <= list[list.length - 1]); r = resets(++k)) list.push(r);
  } else list = [...resets].sort((a, b) => a - b);
  return list.map((r) => r - lead).filter((p) => p >= 0 && p <= length);
}
/** The nearest landing point backwards or forwards, wrapping round the record. */
function jumpTarget(points: number[], from: number, dir: -1 | 1, lead: number): number {
  if (dir > 0) return points.find((p) => p > from + lead / 100) ?? points[0] ?? 0;
  // a point within half of `lead` is the one we stand on: skipped, so repeated presses keep going
  return [...points].reverse().find((p) => p < from - lead / 2) ?? points[points.length - 1] ?? 0;
}
/** Back pressed again within this time (ms) counts from the last landing, as the animation has moved on since. */
const REPEAT = 1000;

export function PlaybackProvider({ length, resets, lead, speed: range, loops = 5, children }: PlaybackOptions & { children: ReactNode }) {
  // the speed is saved in this browser; the time and the play state start fresh on every visit
  const [saved] = useState(() => createStoredSettings("playback", { speed: range.start },
    (v) => ({ speed: clamp(v.speed, range.min, range.max) })));
  const { speed } = saved.use();
  const [playing, setPlaying] = useState(true);
  const [shown, setShown] = useState<PlaybackTime>({ time: 0, step: 0 });
  // the current time also lives in a ref, so a frame can count runs without side effects in a state updater
  const time = useRef(0);
  const runs = useRef(0);  // through the record since Play was pressed
  const landed = useRef({ at: 0, when: -Infinity });  // the last jump: its moment and when it was made

  useAnimationLoop(({ dt }) => {
    const step = dt * speed;
    let t = time.current + step;
    if (t >= length) {
      t %= length;
      if (++runs.current >= loops) { runs.current = 0; time.current = 0; setShown({ time: 0, step: 0 }); setPlaying(false); return; }
    }
    time.current = t;
    setShown({ time: t, step });
  }, playing);

  const points = useMemo(() => landingPoints(length, resets, lead), [length, resets, lead]);
  const togglePlaying = useCallback(() => setPlaying((p) => { if (!p) runs.current = 0; return !p; }), []);
  const setTime = useCallback((t: number) => {
    time.current = clamp(t, 0, length);
    landed.current.when = -Infinity;  // moved by hand: the next jump counts from here
    setShown({ time: time.current, step: 0 });
  }, [length]);
  const jump = useCallback((dir: -1 | 1) => {
    const now = performance.now();
    const again = dir < 0 && now - landed.current.when < REPEAT;
    const to = jumpTarget(points, again ? landed.current.at : time.current, dir, lead);
    setTime(to);
    landed.current = { at: to, when: now };
  }, [points, lead, setTime]);
  const setSpeed = useCallback((s: number) => saved.set({ speed: s }), [saved]);
  const reset = useCallback(() => { runs.current = 0; setTime(0); saved.reset(); }, [setTime, saved]);

  const value = useMemo(() => ({ playing, togglePlaying, speed, setSpeed, setTime, jump, reset, length, range }),
    [playing, togglePlaying, speed, setSpeed, setTime, jump, reset, length, range]);
  // a paused animation has no motion to blur
  const now = useMemo(() => (playing ? shown : { time: shown.time, step: 0 }), [playing, shown]);
  return <Ctx.Provider value={value}><TimeCtx.Provider value={now}>{children}</TimeCtx.Provider></Ctx.Provider>;
}

export function usePlayback(): Playback {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePlayback outside PlaybackProvider");
  return c;
}
/** The moment shown; changes every frame while playing. */
export const usePlaybackTime = () => useContext(TimeCtx);

/* ── The bar ─────────────────────────────────────────────────────────── */

// Filled icons for the buttons (SVG strings, as the push-button control takes them).
const PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="5" y="4" width="5" height="16" rx="1.5"/><rect fill="currentColor" stroke="none" x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
// Back / forward: a bar and a triangle (as in dashboards-core).
const BACK = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="4" y="5" width="3" height="14" rx="1"/><path fill="currentColor" stroke="none" d="M20 5.9v12.2a.9.9 0 0 1-1.4.75L9.6 12.75a.9.9 0 0 1 0-1.5l9-6.1a.9.9 0 0 1 1.4.75Z"/></svg>';
const FORWARD = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="17" y="5" width="3" height="14" rx="1"/><path fill="currentColor" stroke="none" d="M4 5.9v12.2a.9.9 0 0 0 1.4.75l9-6.1a.9.9 0 0 0 0-1.5l-9-6.1A.9.9 0 0 0 4 5.9Z"/></svg>';
/** Control variables go inline: the style sets them with more specific selectors. */
const PLAY_SIZE = { "--btn-padding": "11px" } as CSSProperties;
const JUMP_SIZE = { "--btn-padding": "8px" } as CSSProperties;

/** Keys typed into these are theirs, not the page's Space shortcut. */
const OWN_KEYS = "input, select, textarea, button, [contenteditable], push-button, range-slider, vertical-slider, check-box, radio-button, toggle-switch, segmented-control, text-field, rotary-knob, date-calendar, color-picker";

/** Within ±0.04 of a power of ten (about ±10 %) the speed thumb sticks to it: ×1000, not ×955 or ×1045. */
const snapDecade = (v: number) => (Math.abs(v - Math.round(v)) < 0.04 ? Math.round(v) : v);

/** A mark under a slider; t = 0..1 along the track, at the thumb's centre for that value. */
export interface Mark { t: number; label: string }

/** One more slider for the bar: caption and value on one line above it, marks under it. */
export function BarControl({ label, value, marks = [], className = "", children }: {
  label: string; value: string; marks?: Mark[]; className?: string; children: ReactNode;
}) {
  return (
    <label className={`playback-control ${className}`}>
      <span className="control-head"><span className="eyebrow">{label}</span><span className="readout">{value}</span></span>
      {children}
      <span className="ticks" aria-hidden>
        {/* labels at the very ends align inwards, so neighbouring sliders' marks don't run together */}
        {marks.map((m) => (
          <span key={m.label} style={{ "--t": m.t, transform: m.t <= 0 ? "none" : m.t >= 1 ? "translateX(-100%)" : undefined } as CSSProperties}>
            {m.label}
          </span>
        ))}
      </span>
    </label>
  );
}

export function PlaybackBar({ caption, marks = [], step = 1, children }: {
  /** Text of a moment, shown above the time bar. */
  caption: (time: number) => string;
  /** Marks under the time bar, `at` in your units. */
  marks?: { at: number; label: string }[];
  /** Smallest move along the time bar, in your units. */
  step?: number;
  /** More sliders after the speed: <BarControl> elements. */
  children?: ReactNode;
}) {
  const { t, lang } = useI18n();
  const { playing, togglePlaying, speed, setSpeed, setTime, jump, length, range } = usePlayback();
  const { time } = usePlaybackTime();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.code !== "Space" || el.closest(OWN_KEYS)) return;
      e.preventDefault();
      togglePlaying();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlaying]);

  // the speed slider is logarithmic: one equal step, and one mark, per power of ten
  const [lo, hi] = [Math.log10(range.min), Math.log10(range.max)];
  const speedMarks: Mark[] = [];
  for (let e = Math.ceil(lo); e <= hi; e++) {
    speedMarks.push({ t: (e - lo) / (hi - lo), label: e < 3 ? String(10 ** e) : `${10 ** (e - 3)}k` });
  }
  const n = new Intl.NumberFormat(lang, { maximumFractionDigits: speed < 10 ? 1 : 0 });

  return (
    <div className="playback">
      <div className="play-btns">
        <Button round style={JUMP_SIZE} icon={BACK} onClick={() => jump(-1)} aria-label={t("play.back")} />
        <Button round style={PLAY_SIZE} icon={playing ? PAUSE : PLAY} pressed={playing} onClick={togglePlaying}
          aria-label={`${playing ? t("play.pause") : t("play.play")} (Space)`} />
        <Button round style={JUMP_SIZE} icon={FORWARD} onClick={() => jump(1)} aria-label={t("play.forward")} />
      </div>
      <BarControl className="control-time" label={t("play.time")} value={caption(time)}
        marks={marks.map((m) => ({ t: m.at / length, label: m.label }))}>
        <Slider aria-label={t("play.time")} min={0} max={length} step={step} value={time} onChange={setTime} />
      </BarControl>
      <BarControl label={t("play.speed")} value={t("play.speed.value", { n: n.format(speed) })} marks={speedMarks}>
        <Slider aria-label={t("play.speed")} min={lo} max={hi} step={0.001} value={Math.log10(speed)}
          onChange={(v) => setSpeed(10 ** snapDecade(v))} />
      </BarControl>
      {children}
    </div>
  );
}
