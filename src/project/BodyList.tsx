"use client";
/** Left panel content: a scrollable list of descriptions. Click to select; selection from the canvas scrolls here. */
import { useEffect, useRef, type CSSProperties } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { BODIES, type Body } from "./bodies";
import { useSimulation } from "./SimulationProvider";

export function BodyList() {
  const { t } = useI18n();
  const { selected, setSelected, settings } = useSimulation();
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (selected) list.current?.querySelector(`[data-id="${selected}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selected]);

  const card = (b: Body) => (
    <button data-id={b.id} className={`body-card ${b.kind}${b.id === selected ? " active" : ""}`}
      style={{ "--body": b.color } as CSSProperties}
      aria-pressed={b.id === selected} onClick={() => setSelected(b.id === selected ? null : b.id)}>
      <span className="body-head">
        <span className="body-dot" aria-hidden />
        <strong>{t(`demo.body.${b.id}.name`)}</strong>
        <span className="eyebrow body-type">{t(`demo.kind.${b.kind}`)}</span>
      </span>
      <span className="body-desc">{t(`demo.body.${b.id}.desc`)}</span>
    </button>
  );

  // Moons hang under their planet as a tree, drawn in the planet's colour.
  return (
    <ul ref={list} className="body-list">
      {BODIES.filter((b) => b.kind !== "moon").map((b) => {
        const moons = settings.moons ? BODIES.filter((m) => m.parent === b.id) : [];
        return (
          <li key={b.id}>
            {card(b)}
            {moons.length > 0 && (
              <ul className="moon-list" style={{ "--tree": b.color } as CSSProperties}>
                {moons.map((m) => <li key={m.id}>{card(m)}</li>)}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
