/**
 * Visual styles: this version has one, Flat (solid fills, thin borders, no gradients, shadows or
 * bevels). A style is one CSS file, scoped to <html data-style="...">, that paints the template's own
 * elements (buttons, fields, menus, panels) and the optional controls in src/controls. With a single
 * style listed there is no Style picker; to add one, import its file, name it here and add a
 * `style.<name>` string to the language files.
 */
import "./flat.css";

const STYLES = ["flat"] as const;

export type StyleKey = (typeof STYLES)[number];
export const STYLE_ORDER: StyleKey[] = [...STYLES];
export const DEFAULT_STYLE: StyleKey = STYLES[0];
export const isStyle = (s: unknown): s is StyleKey => STYLE_ORDER.includes(s as StyleKey);
