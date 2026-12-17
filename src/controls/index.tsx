"use client";
/**
 * The controls from webappcontrols as React components. They follow the palette, dark/light
 * theme and the active style (src/layout/styles) automatically. The animation bar
 * (src/layout/playback) uses the button and the slider; the other controls are optional.
 *
 * Values are controlled: pass `value` / `checked` and update it in `onChange`.
 */
import type { CSSProperties } from "react";
import { WebComponent, type AttrValue } from "./WebComponent";
import "./controls.css";

export { loadControls } from "./WebComponent";

interface Base { className?: string; style?: CSSProperties; disabled?: boolean; "aria-label"?: string }
type Accent = "primary" | "secondary";
const num = (s: string | null, dflt = 0) => { const v = parseFloat(s ?? ""); return Number.isFinite(v) ? v : dflt; };
const base = ({ className, style }: Base) => ({ className, style });
const a11y = (p: Base): Record<string, AttrValue> => ({ disabled: p.disabled, "aria-label": p["aria-label"] });

/**
 * Push button. `icon` is an SVG string (24×24 viewBox, stroked); `pressed` shows the active (accent) state;
 * `round` makes a circle (for an icon-only button); `noHoverEdge` keeps the border colour on hover.
 */
export function Button(p: Base & {
  label?: string; icon?: string; accent?: Accent; pressed?: boolean; round?: boolean; noHoverEdge?: boolean; onClick?: () => void;
}) {
  return <WebComponent tag="push-button" {...base(p)} attrs={{
    ...a11y(p), label: p.label, icon: p.icon, accent: p.accent, pressed: p.pressed, round: p.round, "no-hover-edge": p.noHoverEdge,
  }}
    on={{ activate: () => p.onClick?.() }} />;
}

export function TextField(p: Base & { value?: string; placeholder?: string; caption?: string; onChange?: (value: string) => void }) {
  return <WebComponent tag="text-field" {...base(p)} attrs={{ ...a11y(p), value: p.value, placeholder: p.placeholder, caption: p.caption }}
    on={{ change: (e) => p.onChange?.(String(e.detail?.value ?? "")) }} />;
}

/** Checkbox; `indeterminate` shows a dash (cleared by the next click). */
export function Checkbox(p: Base & { checked?: boolean; indeterminate?: boolean; label?: string; accent?: Accent; onChange?: (checked: boolean) => void }) {
  return <WebComponent tag="check-box" {...base(p)} attrs={{ ...a11y(p), checked: p.checked, indeterminate: p.indeterminate, label: p.label, accent: p.accent }}
    on={{ change: (e) => p.onChange?.(!!e.detail?.checked) }} />;
}

/** Radio button; buttons with the same `name` form a group. */
export function Radio(p: Base & { checked?: boolean; label?: string; name?: string; accent?: Accent; onChange?: () => void }) {
  return <WebComponent tag="radio-button" {...base(p)} attrs={{ ...a11y(p), checked: p.checked, label: p.label, name: p.name, accent: p.accent }}
    on={{ change: () => p.onChange?.() }} />;
}

export function Toggle(p: Base & { checked?: boolean; label?: string; accent?: Accent; onChange?: (checked: boolean) => void }) {
  return <WebComponent tag="toggle-switch" {...base(p)} attrs={{ ...a11y(p), checked: p.checked, label: p.label, accent: p.accent }}
    on={{ change: (e) => p.onChange?.(!!e.detail?.checked) }} />;
}

/** Segmented control: one of several options. `value` is the selected option's key. */
export function Segmented(p: Base & {
  options: { key: string; label: string }[]; value: string; columns?: number; accent?: Accent; noHoverEdge?: boolean;
  onChange?: (key: string) => void;
}) {
  return <WebComponent tag="segmented-control" {...base(p)} attrs={{
    ...a11y(p), values: JSON.stringify(p.options.map((o) => o.label)), keys: JSON.stringify(p.options.map((o) => o.key)),
    value: p.value, columns: p.columns ?? p.options.length, accent: p.accent, "no-hover-edge": p.noHoverEdge,
  }} on={{ change: (e) => p.onChange?.(String(e.detail?.value)) }} />;
}

type SliderProps = Base & {
  value: number; min?: number; max?: number; step?: number;
  /** "progress" (filled to the thumb, default), "value" (no fill), "range" (two thumbs: value..value2) */
  mode?: "progress" | "value" | "range"; value2?: number; label?: string;
  onChange?: (value: number, value2: number) => void;
};
const sliderAttrs = (p: SliderProps) => ({
  ...a11y(p), value: p.value, value2: p.value2, min: p.min ?? 0, max: p.max ?? 100, step: p.step ?? 1, mode: p.mode, label: p.label,
});
const sliderOn = (p: SliderProps) => ({ input: (e: CustomEvent) => {
  if (e.detail && typeof e.detail.value === "number") p.onChange?.(e.detail.value, e.detail.value2);
} });

export function Slider(p: SliderProps) {
  return <WebComponent tag="range-slider" {...base(p)} attrs={sliderAttrs(p)} on={sliderOn(p)} />;
}
export function VerticalSlider(p: SliderProps) {
  return <WebComponent tag="vertical-slider" {...base(p)} attrs={sliderAttrs(p)} on={sliderOn(p)} />;
}

export function Progress(p: Base & { value: number; max?: number; label?: string }) {
  return <WebComponent tag="progress-bar" {...base(p)} attrs={{ value: p.value, max: p.max ?? 100, label: p.label }} />;
}

/** Rotary knob: continuous (min..max) or enum (`values`, value = index). */
export function Knob(p: Base & {
  value: number; min?: number; max?: number; step?: number; mode?: "continuous" | "enum"; values?: string[]; label?: string;
  onChange?: (value: number) => void;
}) {
  return <WebComponent tag="rotary-knob" {...base(p)} attrs={{
    ...a11y(p), value: p.value, min: p.min ?? 0, max: p.max ?? 100, step: p.step ?? 1, mode: p.mode,
    values: p.values ? JSON.stringify(p.values) : undefined, label: p.label,
  }} on={{ input: (_e, el) => p.onChange?.(num(el.getAttribute("value"))) }} />;
}

interface GaugeProps extends Base { value: number; min?: number; max?: number; label?: string; segments?: number; growSegments?: boolean }
const gaugeAttrs = (p: GaugeProps) => ({ value: p.value, min: p.min ?? 0, max: p.max ?? 100, label: p.label, segments: p.segments, "grow-segments": p.growSegments });

/** Arc gauge; angles in degrees from 12 o'clock (default 225 → 135), filling clockwise ("cw") or counter-clockwise. */
export function CircularGauge(p: GaugeProps & { startAngle?: number; endAngle?: number; direction?: "cw" | "ccw" }) {
  return <WebComponent tag="circular-gauge" {...base(p)} attrs={{
    ...gaugeAttrs(p), "start-angle": p.startAngle ?? 225, "end-angle": p.endAngle ?? 135, direction: p.direction,
  }} />;
}
export function LinearGauge(p: GaugeProps & { direction?: "horizontal" | "vertical" }) {
  return <WebComponent tag="linear-gauge" {...base(p)} attrs={{ ...gaugeAttrs(p), direction: p.direction ?? "horizontal" }} />;
}

export function Notification(p: Base & { type?: "note" | "message" | "success" | "warning" | "error"; title?: string; message: string }) {
  return <WebComponent tag="notification-bar" {...base(p)} attrs={{ type: p.type ?? "note", title: p.title, message: p.message }} />;
}

/** Bars: `data` is one series (number[]) or several (number[][]). */
export function BarChart(p: Base & { title?: string; data: number[] | number[][]; labels: string[] }) {
  return <WebComponent tag="bar-chart" {...base(p)} attrs={{ title: p.title, data: JSON.stringify(p.data), labels: JSON.stringify(p.labels) }} />;
}
/** Lines; mode "area" fills under the lines, "activity" shades alternate day/night bands. */
export function LineChart(p: Base & { title?: string; data: number[][]; labels: string[]; mode?: "line" | "area" | "activity" }) {
  return <WebComponent tag="line-chart" {...base(p)} attrs={{ title: p.title, data: JSON.stringify(p.data), labels: JSON.stringify(p.labels), mode: p.mode }} />;
}

/** Month calendar; dates as "YYYY-MM-DD". Range mode reports { start, end }. */
export function Calendar(p: Base & { value?: string; end?: string; mode?: "single" | "range"; onChange?: (start: string, end?: string) => void }) {
  return <WebComponent tag="date-calendar" {...base(p)} attrs={{ ...a11y(p), value: p.value, end: p.end, mode: p.mode }}
    on={{ change: (e) => e.detail?.start !== undefined ? p.onChange?.(e.detail.start, e.detail.end) : p.onChange?.(e.detail?.value) }} />;
}

/** OKLCH colour picker; value as "#rrggbb". */
export function ColorPicker(p: Base & { value: string; size?: number; onChange?: (hex: string) => void }) {
  return <WebComponent tag="color-picker" {...base(p)} attrs={{ ...a11y(p), value: p.value, size: p.size }}
    on={{ change: (e) => e.detail?.value && p.onChange?.(e.detail.value) }} />;
}
