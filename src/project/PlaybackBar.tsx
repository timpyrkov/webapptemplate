"use client";
/**
 * Playback controls under the animation: play/pause, time bar, speed, zoom. Every slider has its
 * caption and value on one line above it, so all sliders sit on the same line. Space toggles play.
 */
import { useEffect, type CSSProperties, type ReactNode } from "react";
import { Button, Slider } from "@/controls";
import { useI18n } from "@/i18n/I18nProvider";
import { MAX_DAYS } from "./bodies";
import { useSimTime, useSimulation } from "./SimulationProvider";

// Filled icons for the play button (SVG strings, as the push-button control takes them).
const PLAY = '<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24"><rect fill="currentColor" stroke="none" x="5" y="4" width="5" height="16" rx="1.5"/><rect fill="currentColor" stroke="none" x="14" y="4" width="5" height="16" rx="1.5"/></svg>';
/** Control variables go inline: each style sets them with more specific selectors. */
const PLAY_SIZE = { "--btn-padding": "11px" } as CSSProperties;
/** Keys typed into these are theirs, not the page's Space shortcut. */
const OWN_KEYS = "input, select, textarea, button, [contenteditable], push-button, range-slider, vertical-slider, check-box, radio-button, toggle-switch, segmented-control, text-field, rotary-knob, date-calendar, color-picker";

// Speed and zoom sliders are logarithmic.
/** Speed: ×1 (1 day per second) .. ×10000, one equal step per decade (as in dashboards-core). */
const SPEED_LOG = [0, 4];
const SPEED_TICKS = ["1", "10", "100", "1k", "10k"];
/** Within ±0.04 of a decade (about ±10 %) the thumb sticks to it: ×1000, not ×955 or ×1045. */
const snapDecade = (v: number) => (Math.abs(v - Math.round(v)) < 0.04 ? Math.round(v) : v);
const ZOOM_LOG = [Math.log10(0.5), Math.log10(12)];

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
      <Button className="play-btn" round style={PLAY_SIZE} icon={playing ? PAUSE : PLAY} pressed={playing} onClick={togglePlaying}
        aria-label={`${playing ? t("demo.pause") : t("demo.play")} (Space)`} />
      <Control label={t("demo.timeline")} value={t("demo.time", { y: year, d: day })} className="control-time">
        <Slider aria-label={t("demo.timeline")} min={0} max={MAX_DAYS} step={1} value={days} onChange={setTime} />
      </Control>
      <Control label={t("demo.speed")} value={t("demo.speed.value", { n: n(speed, speed < 10 ? 1 : 0) })} className="control-speed">
        <Slider aria-label={t("demo.speed")} min={SPEED_LOG[0]} max={SPEED_LOG[1]} step={0.001} value={Math.log10(speed)}
          onChange={(v) => setSpeed(10 ** snapDecade(v))} />
        <span className="ticks" aria-hidden>
          {SPEED_TICKS.map((label, i) => <span key={label} style={{ "--t": i } as CSSProperties}>{label}</span>)}
        </span>
      </Control>
      <Control label={t("demo.zoom")} value={`${n(zoom, zoom < 10 ? 1 : 0)}×`}>
        <Slider aria-label={t("demo.zoom")} min={ZOOM_LOG[0]} max={ZOOM_LOG[1]} step={0.01} value={Math.log10(zoom)}
          onChange={(v) => setZoom(10 ** v)} />
      </Control>
    </div>
  );
}
