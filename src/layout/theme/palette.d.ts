export interface PaletteToken { id: string; label: string; hex: string; H: number; S: number; L: number }
export interface PaletteVariant {
  neutrals: PaletteToken[];
  primary: PaletteToken[];
  secondary: PaletteToken[];
  categories: PaletteToken[];
  notifications: Record<"error" | "warning" | "success" | "note" | "message", PaletteToken>;
  /** primary-light, primary-dark, secondary-light, secondary-dark: bevel edges in the Volume and Glow styles */
  extendedAccents: PaletteToken[];
}
export interface PaletteResult {
  darkTinted: PaletteVariant; lightTinted: PaletteVariant;
  darkAccented: PaletteVariant; lightAccented: PaletteVariant;
}
export type PaletteKey = string;
export type NameCategory = "gems" | "pigment" | "natural" | "flower" | "beverage";
