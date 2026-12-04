"use client";
/**
 * Theme = palette key × dark/light. Only the *tinted* variants are exposed (per palette-modules/PROMPT.md).
 * Generates the full token layer and writes it to :root as CSS custom properties.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { createStoredValue, storageKey } from "@/layout/lib/storedValue";
import { DEFAULT_FONT, FONT_ORDER, FONTS, isFont, type FontKey } from "@/layout/fonts";
import { DEFAULT_STYLE, isStyle, STYLE_ORDER, type StyleKey } from "@/layout/styles";
import { DEFAULT_MODE, DEFAULT_PALETTE_CHOICE, PALETTE_CHOICES } from "./choices";
import { PALETTES, PALETTE_I18N } from "./palettes.js";
import { createPalette } from "./palette_tools.js";
import type { NameCategory, PaletteKey, PaletteVariant } from "./palette";

export type Mode = "dark" | "light";

// Explicit defaults required by PROMPT.md §6
const GEN = { N: 12, M: 5, L: 7, lmin: 0.05, lmax: 0.95, power: 1.5, sigmoid: 3.0,
  accentLight: 0.55, accentDark: 0.45, alertL: 0.55, categoryL: 0.55, mode: "linear" as const };

interface ThemeCtx {
  palette: PaletteKey; setPalette: (k: PaletteKey) => void;
  mode: Mode; setMode: (m: Mode) => void; toggleMode: () => void;
  paletteOrder: PaletteKey[];
  paletteName: (key: PaletteKey, lang: string, category?: NameCategory) => string;
  /** Visual style (src/layout/styles): flat, gradient, volume, glow, or whichever are listed. */
  style: StyleKey; setStyle: (s: StyleKey) => void;
  styleOrder: StyleKey[];
  /** Interface font (src/layout/fonts). */
  font: FontKey; setFont: (f: FontKey) => void;
  fontOrder: FontKey[];
}

const Ctx = createContext<ThemeCtx | null>(null);
const STORAGE = storageKey("theme");

export function getPaletteName(key: PaletteKey, category: NameCategory, lang: string): string {
  const cat = PALETTE_I18N[key]?.[category];
  return cat?.[lang] || cat?.en || PALETTES[key]?.[category] || key;
}

// ---- readable text (WCAG 2.2 contrast) -----------------------------------------------------------
// Some palettes give link and button colours that are too faint on their own background (as low as 1.9:1).
// These keep the palette's hue and move only lightness until the text reads at 4.5:1 on every surface.

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function mix(hex: string, towards: string, share: number): string {
  const [a, b] = [channels(hex), channels(towards)];
  return "#" + a.map((c, i) => Math.round((c + (b[i] - c) * share) * 255).toString(16).padStart(2, "0")).join("");
}
/** The colour, darkened (light mode) or lightened (dark mode) just enough to read on all these backgrounds. */
export function readable(hex: string, backgrounds: string[], mode: Mode, min = 4.5): string {
  const towards = mode === "dark" ? "#ffffff" : "#000000";
  for (let share = 0; share <= 1; share += 0.05) {
    const c = mix(hex, towards, share);
    if (backgrounds.every((bg) => contrast(c, bg) >= min)) return c;
  }
  return towards;
}

function applyTokens(v: PaletteVariant, mode: Mode) {
  const root = document.documentElement;
  const s = root.style;
  v.neutrals.forEach((t, i) => s.setProperty(`--neutral-${i + 1}`, t.hex));
  v.primary.forEach((t, i) => s.setProperty(`--primary-${i + 1}`, t.hex));
  v.secondary.forEach((t, i) => s.setProperty(`--secondary-${i + 1}`, t.hex));
  v.categories.forEach((t, i) => s.setProperty(`--category-${i + 1}`, t.hex));
  for (const [k, t] of Object.entries(v.notifications)) s.setProperty(`--color-${k}`, t.hex);
  // Convenience aliases that flip with the theme (lighter accent for dark bg, darker for light bg)
  const M = v.primary.length;
  const surfaces = [v.neutrals[0].hex, v.neutrals[1].hex, v.neutrals[2].hex];  // page, panels, raised
  s.setProperty("--link", readable(mode === "dark" ? v.primary[0].hex : v.primary[M - 1].hex, surfaces, mode));
  s.setProperty("--link-secondary", readable(mode === "dark" ? v.secondary[0].hex : v.secondary[M - 1].hex, surfaces, mode));
  s.setProperty("--color-error-text", readable(v.notifications.error.hex, surfaces, mode));
  // text on the accent buttons: whichever end of the neutral ramp reads better on the middle of the accent
  const accent = v.primary[Math.floor(M / 2)].hex;
  const [dark, light] = [v.neutrals[0].hex, v.neutrals[v.neutrals.length - 1].hex];
  s.setProperty("--on-accent", contrast(dark, accent) >= contrast(light, accent) ? dark : light);
  // bevel edges (primary-light, ...) for the Volume and Glow styles
  for (const t of v.extendedAccents ?? []) s.setProperty(`--${t.label}`, t.hex);
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
}

interface Theme { palette: PaletteKey; mode: Mode; style: StyleKey; font: FontKey }
/** The palettes offered (src/layout/theme/choices.ts), unknown keys dropped. */
const OFFERED: PaletteKey[] = PALETTE_CHOICES.filter((k) => PALETTES[k]);
const DEFAULT_PALETTE: PaletteKey = OFFERED.includes(DEFAULT_PALETTE_CHOICE) ? DEFAULT_PALETTE_CHOICE : OFFERED[0];
const DEFAULT_THEME: Theme = { palette: DEFAULT_PALETTE, mode: DEFAULT_MODE, style: DEFAULT_STYLE, font: DEFAULT_FONT };

/** Saved palette, mode, style and font, each checked, else the defaults. Nothing is written until the
 *  user changes something, so defaults never overwrite a saved choice. */
const theme = createStoredValue<Theme>(STORAGE, (raw) => {
  try {
    const saved = JSON.parse(raw || "null");
    return {
      palette: OFFERED.includes(saved?.palette) ? saved.palette : DEFAULT_THEME.palette,
      mode: saved?.mode === "light" || saved?.mode === "dark" ? saved.mode : DEFAULT_THEME.mode,
      style: isStyle(saved?.style) ? saved.style : DEFAULT_THEME.style,
      font: isFont(saved?.font) ? saved.font : DEFAULT_THEME.font,
    };
  } catch { return DEFAULT_THEME; }
}, DEFAULT_THEME);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const current = theme.use();
  const { palette, mode, style, font } = current;

  useEffect(() => {  // write the token layer to :root whenever palette, mode or style changes
    const p = PALETTES[palette] ?? PALETTES[DEFAULT_PALETTE];
    const result = createPalette({ main: p.main, seeds: p.accents, ...GEN });
    applyTokens(mode === "dark" ? result.darkTinted : result.lightTinted, mode);
    document.documentElement.dataset.style = style;
    document.documentElement.dataset.font = font;
    // canvas-drawn controls cache colours and fonts in JS; this tells them to re-read and redraw,
    // now and again once a web font has loaded (canvas text does not re-render by itself)
    const redraw = () => document.dispatchEvent(new CustomEvent("palette-changed"));
    redraw();
    const face = FONTS[font].load;
    if (face && document.fonts) document.fonts.load(face).then(redraw, () => {});
  }, [palette, mode, style, font]);

  const save = useCallback((changes: Partial<Theme>) => theme.write(JSON.stringify({ ...theme.get(), ...changes })), []);
  const setPalette = useCallback((k: PaletteKey) => { if (OFFERED.includes(k)) save({ palette: k }); }, [save]);
  const setMode = useCallback((m: Mode) => save({ mode: m }), [save]);
  const toggleMode = useCallback(() => save({ mode: theme.get().mode === "dark" ? "light" : "dark" }), [save]);
  const setStyle = useCallback((s: StyleKey) => { if (isStyle(s)) save({ style: s }); }, [save]);
  const setFont = useCallback((f: FontKey) => { if (isFont(f)) save({ font: f }); }, [save]);

  const value = useMemo<ThemeCtx>(() => ({
    palette, setPalette, mode, setMode, toggleMode, paletteOrder: OFFERED,
    paletteName: (key, lang, category = "gems") => getPaletteName(key, category, lang),
    style, setStyle, styleOrder: STYLE_ORDER, font, setFont, fontOrder: FONT_ORDER,
  }), [palette, mode, style, font, setPalette, setMode, toggleMode, setStyle, setFont]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTheme(): ThemeCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTheme outside ThemeProvider");
  return c;
}
