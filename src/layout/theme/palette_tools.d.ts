import type { PaletteResult, PaletteVariant } from "./palette";
export function createPalette(opts: {
  main: string; seeds: string[]; N?: number; M?: number; L?: number;
  lmin?: number; lmax?: number; accentLight?: number; accentDark?: number;
  alertL?: number; categoryL?: number; sigmoid?: number; mode?: "linear" | "circle" | "superellipse"; power?: number;
}): PaletteResult;
export function paletteToTokens(variant: PaletteVariant, name?: string): Record<string, Record<string, string>>;
export function exportPaletteJson(all: PaletteResult): object;
export function downloadPaletteJson(all: PaletteResult, filename?: string): void;
export function changeColorSaturation(hex: string, amount: number): string;
