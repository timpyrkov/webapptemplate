"use client";
/** Main panel: animation area on top, the animation bar at the bottom, with a zoom slider added to it. */
import { Slider } from "@/controls";
import { useI18n } from "@/i18n/I18nProvider";
import { BarControl, PlaybackBar } from "@/layout/playback";
import { YEAR } from "./bodies";
import { useSimulation } from "./SimulationProvider";
import { SolarCanvas } from "./SolarCanvas";

/** The zoom slider is logarithmic: from 0.5× to 12×. */
const ZOOM_LOG = [Math.log10(0.5), Math.log10(12)];

export function MainView() {
  const { t, lang } = useI18n();
  const { zoom, setZoom } = useSimulation();
  const n = (x: number, digits: number) => new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(x);
  const caption = (days: number) => {
    const year = Math.floor(days / YEAR);
    return t("demo.time", { y: year, d: Math.floor(days - year * YEAR) + 1 });
  };
  return (
    <div className="stage">
      <SolarCanvas />
      <PlaybackBar caption={caption} marks={[0, 25, 50, 75, 100, 125, 150].map((y) => ({ at: y * YEAR, label: n(y, 0) }))}>
        <BarControl label={t("demo.zoom")} value={`${n(zoom, zoom < 10 ? 1 : 0)}×`}
          marks={[0.5, 1, 2, 5, 10].map((z) => ({ t: (Math.log10(z) - ZOOM_LOG[0]) / (ZOOM_LOG[1] - ZOOM_LOG[0]), label: n(z, 1) }))}>
          <Slider aria-label={t("demo.zoom")} min={ZOOM_LOG[0]} max={ZOOM_LOG[1]} step={0.01} value={Math.log10(zoom)}
            onChange={(v) => setZoom(10 ** v)} />
        </BarControl>
      </PlaybackBar>
    </div>
  );
}
