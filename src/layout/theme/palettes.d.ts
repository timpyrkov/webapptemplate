import type { NameCategory, PaletteKey } from "./palette";
export const PALETTES: Record<PaletteKey, { gems: string; pigment: string; natural: string; flower: string; beverage: string; main: string; accents: string[] }>;
export const PALETTE_I18N: Record<PaletteKey, Record<NameCategory, Record<string, string>>>;
export const PALETTE_ORDER: PaletteKey[];
export const DEFAULT_PALETTE: PaletteKey;
