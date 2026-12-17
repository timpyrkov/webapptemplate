export interface PaletteToken { id: string; label: string; hex: string; H: number; S: number; L: number }
export interface PaletteVariant {
  neutrals: PaletteToken[];
  primary: PaletteToken[];
  secondary: PaletteToken[];
  categories: PaletteToken[];
  notifications: Record<"error" | "warning" | "success" | "note" | "message", PaletteToken>;
}
export interface PaletteResult {
  darkTinted: PaletteVariant; lightTinted: PaletteVariant;
  darkAccented: PaletteVariant; lightAccented: PaletteVariant;
}
export type PaletteKey = string;
export type NameCategory = "gems" | "pigment" | "natural" | "flower" | "beverage";
