"use client";
/**
 * Bridge between React and the Web Components in ./wc (from webappcontrols).
 *
 * - The components register themselves on import (customElements.define), which needs a browser,
 *   so they load lazily on first use. Until then the tag renders as an empty element of the
 *   right size; the browser upgrades it in place once defined.
 * - Attributes are written imperatively and only when they differ from the element's current
 *   value. Components that rebuild their DOM on an attribute change (text field, toggles) then
 *   do not lose focus or caret when React re-renders with the value they already show.
 * - Canvas-drawn components get the active style's flags (flat / volume / glow) as attributes.
 */
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { STYLES, type StyleDef } from "@/layout/styles";
import { useTheme } from "@/layout/theme/ThemeProvider";

let loading: Promise<unknown> | null = null;
/** Registers all components once; safe to call any number of times. */
export const loadControls = () =>
  (loading ??= Promise.all([import("./wc/flat.js"), import("./wc/gauges.js"), import("./wc/rotary-knob.js")]));

export type AttrValue = string | number | boolean | null | undefined;

/** Which style flags each canvas component understands (as in webappcontrols). */
const CANVAS_FLAGS: Record<string, (keyof StyleDef["canvas"])[]> = {
  "rotary-knob": ["flat", "volume", "glow"],
  "circular-gauge": ["flat", "volume", "glow"],
  "linear-gauge": ["volume", "glow"],
  "bar-chart": ["flat", "glow"],
  "line-chart": ["flat", "glow"],
};

interface Props {
  tag: string;
  attrs: Record<string, AttrValue>;
  /** DOM event name → handler, e.g. { input: (e) => ... }. */
  on?: Record<string, (e: CustomEvent, el: HTMLElement) => void>;
  className?: string;
  style?: CSSProperties;
}

export function WebComponent({ tag, attrs, on, className, style }: Props) {
  const ref = useRef<HTMLElement>(null);
  const prevKeys = useRef<string[]>([]);
  const { style: styleKey } = useTheme();
  useEffect(() => { void loadControls(); }, []);

  const canvas = (STYLES as Record<string, StyleDef>)[styleKey]?.canvas ?? {};
  const all: Record<string, AttrValue> = { ...attrs };
  for (const flag of CANVAS_FLAGS[tag] ?? []) all[flag] = !!canvas[flag];

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const k of prevKeys.current) if (!(k in all) && el.hasAttribute(k)) el.removeAttribute(k);
    for (const [k, v] of Object.entries(all)) {
      if (v === false || v === null || v === undefined) { if (el.hasAttribute(k)) el.removeAttribute(k); continue; }
      const s = v === true ? "" : String(v);
      if (el.getAttribute(k) !== s) el.setAttribute(k, s);
    }
    prevKeys.current = Object.keys(all);
  });

  const handlers = useRef(on);
  useEffect(() => { handlers.current = on; });
  const names = Object.keys(on ?? {}).sort().join(" ");
  useEffect(() => {
    const el = ref.current;
    if (!el || !names) return;
    const bound = names.split(" ").map((name) => {
      const fn = (e: Event) => handlers.current?.[name]?.(e as CustomEvent, el);
      el.addEventListener(name, fn);
      return [name, fn] as const;
    });
    return () => bound.forEach(([name, fn]) => el.removeEventListener(name, fn));
  }, [names]);

  const Tag = tag as "div";  // any custom element tag; typed as a plain element for JSX
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={className} style={style} suppressHydrationWarning />;
}
