/**
 * Interface fonts: the only list to edit. Each font is a key here plus a block in fonts.css
 * (its @font-face, if any, and its `:root[data-font=...]` rule). Delete both to drop a font;
 * with one left the Font picker disappears.
 *
 * Orbitron has Latin letters only: fonts.css switches back to the default font for Russian.
 */
import "./fonts.css";

export const FONTS = {
  default: { load: null },
  system: { load: null },
  orbitron: { load: '16px "Orbitron"' },
} satisfies Record<string, { load: string | null }>;

export type FontKey = keyof typeof FONTS;
export const FONT_ORDER = Object.keys(FONTS) as FontKey[];
export const DEFAULT_FONT: FontKey = "default" in FONTS ? ("default" as FontKey) : FONT_ORDER[0];
export const isFont = (f: unknown): f is FontKey => typeof f === "string" && f in FONTS;
