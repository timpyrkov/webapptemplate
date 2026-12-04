/**
 * Palettes offered to visitors, in picker order, and the defaults: the only place to edit.
 * Keys come from palettes.js (ruby, gold, anthracite, amber, diamond, onyx, topaz, emerald,
 * sapphire, amethyst, opal, tourmaline, marble, agate, quartz). Keep one and the palette picker
 * disappears. palettes.js itself stays untouched: it is only data.
 */
export const PALETTE_CHOICES: string[] = [
  "ruby", "gold", "anthracite", "amber", "diamond", "onyx", "topaz", "emerald",
  "sapphire", "amethyst", "opal", "tourmaline", "marble", "agate", "quartz",
];
/** First visit; falls back to the first choice if it is not offered. */
export const DEFAULT_PALETTE_CHOICE = "amber";
export const DEFAULT_MODE: "dark" | "light" = "dark";
