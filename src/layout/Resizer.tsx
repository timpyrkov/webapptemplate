"use client";
/**
 * A drag handle on the inner edge of a docked side panel. Dragging changes the panel's width
 * live; the width is saved when the drag ends. Double-click restores the default. Arrow keys
 * work too, so the handle is usable without a mouse.
 */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { clampWidth, DEFAULT_WIDTHS, panelWidths, type Widths } from "./panelWidths";

export function Resizer({ side, widths, onDrag }: {
  side: keyof Widths; widths: Widths; onDrag: (w: Widths | null) => void;
}) {
  const { t } = useI18n();
  const start = useRef<{ x: number; w: number } | null>(null);
  const [active, setActive] = useState(false);
  const save = (w: Widths) => panelWidths.write(JSON.stringify(w));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, w: widths[side] };
    setActive(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    onDrag({ ...widths, [side]: clampWidth(side, start.current.w + (side === "left" ? dx : -dx)) });
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    setActive(false);
    save(widths);
    onDrag(null);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 40 : 10;
    const grow = side === "left" ? e.key === "ArrowRight" : e.key === "ArrowLeft";
    const shrink = side === "left" ? e.key === "ArrowLeft" : e.key === "ArrowRight";
    if (!grow && !shrink) return;
    e.preventDefault();
    save({ ...widths, [side]: clampWidth(side, widths[side] + (grow ? step : -step)) });
  };
  const style: CSSProperties = side === "left" ? { left: `calc(${widths.left}px - 4px)` } : { right: `calc(${widths.right}px - 4px)` };
  return (
    <div className={`resizer${active ? " active" : ""}`} style={style} role="separator" aria-orientation="vertical"
      aria-label={t(side === "left" ? "nav.resizeLeft" : "nav.resizeRight")} aria-valuenow={widths[side]} tabIndex={0}
      title={t("nav.resizeHint")} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onKeyDown={key} onDoubleClick={() => save({ ...widths, [side]: DEFAULT_WIDTHS[side] })} />
  );
}
