/** Side panel behaviour (from the project's `panels` options) and widths, set by dragging their edges; remembered per browser. */
import { createStoredValue, storageKey } from "@/layout/lib/storedValue";
import { project } from "@/project";
import type { PanelMode } from "./types";

export interface Widths { left: number; right: number }
type Side = keyof Widths;

const opts = project.panels ?? {};
const content = { left: project.Left, right: project.Right };
const DEFAULTS = { left: { width: 260, min: 200, max: 440 }, right: { width: 360, min: 300, max: 900 } };

/** Resolved settings for each side; a side without content is `none`. */
export const PANELS = Object.fromEntries((["left", "right"] as const).map((side) => {
  const o = opts[side] ?? {};
  const d = DEFAULTS[side];
  const min = o.minWidth ?? d.min, max = Math.max(o.maxWidth ?? d.max, min);
  const mode: PanelMode = content[side] ? (o.mode ?? "collapsible") : "none";
  return [side, { mode, resizable: o.resizable ?? true, min, max, width: Math.min(Math.max(o.width ?? d.width, min), max) }];
})) as Record<Side, { mode: PanelMode; resizable: boolean; min: number; max: number; width: number }>;

export const DEFAULT_WIDTHS: Widths = { left: PANELS.left.width, right: PANELS.right.width };

export const clampWidth = (side: Side, px: number) =>
  Math.round(Math.min(Math.max(px, PANELS[side].min), PANELS[side].max));

export const panelWidths = createStoredValue<Widths>(storageKey("panel-widths"), (raw) => {
  try {
    const w = JSON.parse(raw ?? "null") as Widths | null;
    if (w && typeof w.left === "number" && typeof w.right === "number") {
      // a panel that cannot be resized always has its configured width
      return {
        left: PANELS.left.resizable ? clampWidth("left", w.left) : DEFAULT_WIDTHS.left,
        right: PANELS.right.resizable ? clampWidth("right", w.right) : DEFAULT_WIDTHS.right,
      };
    }
  } catch { /* fall through */ }
  return DEFAULT_WIDTHS;
}, DEFAULT_WIDTHS);
