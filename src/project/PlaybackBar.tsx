"use client";
/**
 * Playback controls under the animation: rewind / play-pause / forward, time bar, speed, zoom. Every
 * slider has its caption and value on one line above it, so all sliders sit on the same line, and
 * marks under it (years, decades, zoom steps). Space toggles play.
 */
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Button, Slider } from "@/controls";
import { useI18n } from "@/i18n/I18nProvider";
import { MAX_DAYS } from "./bodies";
import { useSimTime, useSimulation } from "./SimulationProvider";

// Filled icons for the play button (SVG strings, as the push-button control takes them).
const PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="5" y="4" width="5" height="16" rx="1.5"/><rect fill="currentColor" stroke="none" x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
// Rewind / forward: a bar and a triangle (as in dashboards-core).
const PREV = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="4" y="5" width="3" height="14" rx="1"/><path fill="currentColor" stroke="none" d="M20 5.9v12.2a.9.9 0 0 1-1.4.75L9.6 12.75a.9.9 0 0 1 0-1.5l9-6.1a.9.9 0 0 1 1.4.75Z"/></svg>';
const NEXT = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="17" y="5" width="3" height="14" rx="1"/><path fill="currentColor" stroke="none" d="M4 5.9v12.2a.9.9 0 0 0 1.4.75l9-6.1a.9.9 0 0 0 0-1.5l-9-6.1A.9.9 0 0 0 4 5.9Z"/></svg>';
/** Control variables go inline: each style sets them with more specific selectors. */
const PLAY_SIZE = { "--btn-padding": "11px" } as CSSProperties;
const JUMP_SIZE = { "--btn-padding": "8px" } as CSSProperties;

const YEAR = 365.25;
/** One day before each New Year inside the record: Year k-1, day 365. */
const PRE_ROLLOVER = Array.from({ length: Math.floor(MAX_DAYS / YEAR) }, (_, k) => (k + 1) * YEAR - 1);
/**
 * Rewind / forward: the nearest point one day before a year rollover, backwards or forwards,
 * wrapping round the record. Backwards skips points within half a day, so repeated clicks keep going.
 */
function jumpTarget(days: number, dir: -1 | 1): number {
  if (dir > 0) return PRE_ROLLOVER.find((d) => d > days + 0.01) ?? PRE_ROLLOVER[0];
  return [...PRE_ROLLOVER].reverse().find((d) => d < days - 0.5) ?? PRE_ROLLOVER[PRE_ROLLOVER.length - 1];
}
/** Keys typed into these are theirs, not the page's Space shortcut. */
const OWN_KEYS = "input, select, textarea, button, [contenteditable], push-button, range-slider, vertical-slider, check-box, radio-button, toggle-switch, segmented-control, text-field, rotary-knob, date-calendar, color-picker";

// Speed and zoom sliders are logarithmic.
/** Speed: ×1 (1 day per second) .. ×10000, one equal step per decade (as in dashboards-core). */
const SPEED_LOG = [0, 4];
/** Within ±0.04 of a decade (about ±10 %) the thumb sticks to it: ×1000, not ×955 or ×1045. */
const snapDecade = (v: number) => (Math.abs(v - Math.round(v)) < 0.04 ? Math.round(v) : v);
const ZOOM_LOG = [Math.log10(0.5), Math.log10(12)];

/** Marks under a slider; t = 0..1 along the track, at the thumb's centre for that value. */
type Mark = { t: number; label: string };
const TIME_MARKS = (n: (x: number, d: number) => string): Mark[] =>
  [0, 25, 50, 75, 100, 125, 150].map((y) => ({ t: (y * YEAR) / MAX_DAYS, label: n(y, 0) }));
const SPEED_MARKS: Mark[] = ["1", "10", "100", "1k", "10k"].map((label, i) => ({ t: i / 4, label }));
const ZOOM_MARKS = (n: (x: number, d: number) => string): Mark[] =>
  [0.5, 1, 2, 5, 10].map((z) => ({ t: (Math.log10(z) - ZOOM_LOG[0]) / (ZOOM_LOG[1] - ZOOM_LOG[0]), label: n(z, 1) }));

function Ticks({ marks }: { marks: Mark[] }) {
  return (
    <span className="ticks" aria-hidden>
      {/* labels at the very ends align inwards, so neighbouring sliders' marks don't run together */}
      {marks.map((m) => (
        <span key={m.label} style={{ "--t": m.t, transform: m.t <= 0 ? "none" : m.t >= 1 ? "translateX(-100%)" : undefined } as CSSProperties}>
          {m.label}
        </span>
      ))}
    </span>
  );
}

function Control({ label, value, className = "", children }: { label: string; value: string; className?: string; children: ReactNode }) {
  return (
    <label className={`playback-control ${className}`}>
      <span className="control-head"><span className="eyebrow">{label}</span><span className="readout">{value}</span></span>
      {children}
    </label>
  );
}

export function PlaybackBar() {
  const { t, lang } = useI18n();
  const { playing, togglePlaying, speed, setSpeed, zoom, setZoom, setTime } = useSimulation();
  const jump = (dir: -1 | 1) => setTime(jumpTarget(days, dir));  // the play state is kept
  const { days } = useSimTime();
  const year = Math.floor(days / 365.25);
  const day = Math.floor(days - year * 365.25) + 1;
  const n = (x: number, digits: number) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(x);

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

  return (
    <div className="playback">
      <div className="play-btns">
        <Button round style={JUMP_SIZE} icon={PREV} onClick={() => jump(-1)} aria-label={t("demo.prevRoll")} />
        <Button round style={PLAY_SIZE} icon={playing ? PAUSE : PLAY} pressed={playing} onClick={togglePlaying}
          aria-label={`${playing ? t("demo.pause") : t("demo.play")} (Space)`} />
        <Button round style={JUMP_SIZE} icon={NEXT} onClick={() => jump(1)} aria-label={t("demo.nextRoll")} />
      </div>
      <Control label={t("demo.timeline")} value={t("demo.time", { y: year, d: day })} className="control-time">
        <Slider aria-label={t("demo.timeline")} min={0} max={MAX_DAYS} step={1} value={days} onChange={setTime} />
        <Ticks marks={TIME_MARKS(n)} />
      </Control>
      <Control label={t("demo.speed")} value={t("demo.speed.value", { n: n(speed, speed < 10 ? 1 : 0) })}>
        <Slider aria-label={t("demo.speed")} min={SPEED_LOG[0]} max={SPEED_LOG[1]} step={0.001} value={Math.log10(speed)}
          onChange={(v) => setSpeed(10 ** snapDecade(v))} />
        <Ticks marks={SPEED_MARKS} />
      </Control>
      <Control label={t("demo.zoom")} value={`${n(zoom, zoom < 10 ? 1 : 0)}×`}>
        <Slider aria-label={t("demo.zoom")} min={ZOOM_LOG[0]} max={ZOOM_LOG[1]} step={0.01} value={Math.log10(zoom)}
          onChange={(v) => setZoom(10 ** v)} />
        <Ticks marks={ZOOM_MARKS(n)} />
      </Control>
    </div>
  );
}
