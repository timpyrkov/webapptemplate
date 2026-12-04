/**
 * Visual styles: the only list to edit. Each style is one CSS file, scoped to
 * <html data-style="...">, that paints both the template's own elements (buttons, fields,
 * menus, panels) and the optional controls in src/controls. To keep one style, delete the
 * other lines (import + entry) and their files: unused styles then do not ship, and with a
 * single style left the Style picker disappears.
 *
 * `canvas` flags are passed to the canvas-drawn controls (knob, gauges, charts) as attributes.
 */
import "./flat.css";
import "./gradient.css";
import "./volume.css";
import "./glow.css";

export interface StyleDef {
  canvas: { flat?: boolean; volume?: boolean; glow?: boolean };
}

export const STYLES = {
  flat: { canvas: { flat: true } },
  gradient: { canvas: {} },
  volume: { canvas: { volume: true } },
  glow: { canvas: { volume: true, glow: true } },
} satisfies Record<string, StyleDef>;

export type StyleKey = keyof typeof STYLES;
export const STYLE_ORDER = Object.keys(STYLES) as StyleKey[];
/** Gradient when present, else the first style listed. */
export const DEFAULT_STYLE: StyleKey = "gradient" in STYLES ? ("gradient" as StyleKey) : STYLE_ORDER[0];
export const isStyle = (s: unknown): s is StyleKey => typeof s === "string" && s in STYLES;
