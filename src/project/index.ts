/**
 * The project plugged into the layout: here, the Solar System demo. To start a new project,
 * replace this folder and keep exporting `project` (see src/layout/types.ts).
 */
import type { Project } from "@/layout/types";
import { BodyList } from "./BodyList";
import { MainView } from "./MainView";
import { SimSettings } from "./SimSettings";
import { SimulationProvider } from "./SimulationProvider";
import "./project.css";

export const project: Project = {
  metadata: {
    title: "Web App Template",
    description: "Template web UI layout: header, side panels, footer, languages, palettes, dark and light themes.",
  },
  sourceUrl: "https://github.com/timpyrkov/webapptemplate",
  Provider: SimulationProvider,
  Main: MainView,
  Left: BodyList,
  Right: SimSettings,
  // mode: "collapsible" (default) | "fixed" (always shown, no toggle) | "none" (removed)
  panels: {
    left: { mode: "collapsible", resizable: true, width: 260 },
    right: { mode: "collapsible", resizable: true, width: 360 },
  },
};
