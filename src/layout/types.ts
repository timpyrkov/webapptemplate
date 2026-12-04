/**
 * The contract between the layout and a project. A project is a folder (src/project) whose
 * index.ts exports `project: Project`; the layout imports nothing else from it.
 */
import type { Metadata } from "next";
import type { ComponentType, ReactNode } from "react";

/**
 * - `collapsible` (default): shown or hidden with its header toggle; the choice is remembered.
 * - `fixed`: always shown, no toggle. On screens too narrow for a column it still floats
 *   over the content behind a toggle, as otherwise it could not be reached.
 * - `none`: not shown at all, as if its content were left out (handy to switch a panel off).
 */
export type PanelMode = "collapsible" | "fixed" | "none";

export interface PanelOptions {
  mode?: PanelMode;
  /** Drag handle on its inner edge (default true). */
  resizable?: boolean;
  /** Starting width, px (default left 260, right 360). */
  width?: number;
  /** Narrowest and widest the handle allows, px (default left 200–440, right 300–900). */
  minWidth?: number;
  maxWidth?: number;
}

export interface Project {
  /** Page title, description and so on, merged over the layout's defaults. */
  metadata?: Metadata;
  /** Source code link shown at the bottom of About; leave out for none. */
  sourceUrl?: string;
  /** State shared by the main view and the side panels; wraps the whole workspace. */
  Provider?: ComponentType<{ children: ReactNode }>;
  /** Content of the main panel. */
  Main: ComponentType;
  /** Content of the left panel; leave out for no left panel. */
  Left?: ComponentType;
  /** Content of the right panel; leave out for no right panel. */
  Right?: ComponentType;
  /** How each side panel behaves; see PanelOptions. */
  panels?: { left?: PanelOptions; right?: PanelOptions };
}
