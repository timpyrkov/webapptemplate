"use client";
/** The page frame: header, left panel, main, right panel, footer. Panel content comes from the project. */
import { usePathname } from "next/navigation";
import { Fragment, useState, type CSSProperties, type ReactNode } from "react";
import { project } from "@/project";
import { AboutDialog } from "./AboutDialog";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PANELS, panelWidths, type Widths } from "./panelWidths";
import { Resizer } from "./Resizer";
import { useShell } from "./ShellProvider";
import { SidePanel } from "./SidePanel";

const { Provider = Fragment, Left, Right } = project;
/** Pages shown with header and footer only: no side panels, no project state. */
const BARE_PAGES = ["/login", "/controls"];

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/";
  const { panels, floating, closeFloating } = useShell();
  const somethingFloats = (panels.left && floating.left) || (panels.right && floating.right);
  const saved = panelWidths.use();
  const [dragging, setDragging] = useState<Widths | null>(null);  // live width while a handle is dragged
  const widths = dragging ?? saved;
  const style = { "--left-w": `${widths.left}px`, "--right-w": `${widths.right}px` } as CSSProperties;

  if (BARE_PAGES.includes(path)) {
    return (
      <div className="app">
        <Header bare />
        <main className="bare-page">{children}</main>
        <Footer />
        <AboutDialog />
      </div>
    );
  }
  return (
    <div className="app">
      <Header />
      <Provider>
        <div className={`workspace${panels.left ? "" : " no-left"}${panels.right ? "" : " no-right"}${dragging ? " resizing" : ""}`}
          style={style}>
          {panels.left && Left && <SidePanel side="left"><Left /></SidePanel>}
          <main className="main-panel">{children}</main>
          {panels.right && Right && <SidePanel side="right"><Right /></SidePanel>}
          {panels.left && !floating.left && PANELS.left.resizable && <Resizer side="left" widths={widths} onDrag={setDragging} />}
          {panels.right && !floating.right && PANELS.right.resizable && <Resizer side="right" widths={widths} onDrag={setDragging} />}
          {somethingFloats && <div className="panel-backdrop" onClick={closeFloating} aria-hidden />}
        </div>
      </Provider>
      <Footer />
      <AboutDialog />
    </div>
  );
}
