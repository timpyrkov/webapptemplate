"use client";
/** Right panel content: display settings and facts about the selected body. */
import type { CSSProperties } from "react";
import { Button, Slider, Toggle } from "@/controls";
import { useI18n } from "@/i18n/I18nProvider";
import { BODY } from "./bodies";
import { useSimulation, type SimSettings as Settings } from "./SimulationProvider";

const CHECKS: (keyof Settings)[] = ["orbits", "moons", "labels"];
const RESET = '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

export function SimSettings() {
  const { t, lang } = useI18n();
  const { settings, setSettings, selected, reset } = useSimulation();
  const n = (x: number, digits = 0) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(x);
  const b = selected ? BODY[selected] : null;

  return (
    <>
      <div className="settings-group">
        {CHECKS.map((k) => (
          <Toggle key={k} label={t(`demo.show.${k}`)} checked={settings[k] as boolean} onChange={(c) => setSettings({ [k]: c })} />
        ))}
        <div className="setting-slider">
          <span className="control-head"><span className="eyebrow">{t("demo.size")}</span><span className="readout">{n(settings.size, 1)}×</span></span>
          <Slider aria-label={t("demo.size")} min={0.5} max={3} step={0.1} value={settings.size} onChange={(v) => setSettings({ size: v })} />
        </div>
        <Button icon={RESET} label={t("demo.reset")} onClick={reset} style={{ justifySelf: "start", "--btn-padding": "8px 16px" } as CSSProperties} />
      </div>

      <div className="settings-group">
        <span className="eyebrow">{t("demo.selected")}</span>
        {b ? (
          <>
            <h3 className="selected-name">
              <span className="body-dot" style={{ background: b.color }} aria-hidden /> {t(`demo.body.${b.id}.name`)}
            </h3>
            <table className="facts-table">
              <tbody>
                <tr><th>{t("demo.fact.kind")}</th><td>{t(`demo.kind.${b.kind}`)}</td></tr>
                <tr><th>{t("demo.fact.radius")}</th><td>{n(b.km)} km</td></tr>
                {b.kind !== "star" && (
                  <>
                    <tr><th>{t(b.kind === "moon" ? "demo.fact.distanceMoon" : "demo.fact.distance")}</th>
                      <td>{b.kind === "moon" ? `${n(b.distance)} km` : `${n(b.distance, 3)} AU`}</td></tr>
                    <tr><th>{t("demo.fact.period")}</th>
                      <td>{Math.abs(b.period) < 1000 ? `${n(Math.abs(b.period), 2)} ${t("demo.days")}` : `${n(b.period / 365.25, 1)} ${t("demo.years")}`}</td></tr>
                    {b.period < 0 && <tr><th colSpan={2} className="small">{t("demo.retrograde")}</th></tr>}
                  </>
                )}
              </tbody>
            </table>
            <p className="body-desc">{t(`demo.body.${b.id}.desc`)}</p>
          </>
        ) : <p className="muted small" style={{ margin: 0 }}>{t("demo.selectHint")}</p>}
      </div>
    </>
  );
}
