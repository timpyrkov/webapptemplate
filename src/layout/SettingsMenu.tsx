"use client";
/** ⚙ button and its dropdown. Global, app-wide settings live here. */
import { Settings as SettingsIcon } from "lucide-react";
import { useRef } from "react";
import { LANGS, MULTILINGUAL, useI18n, type Lang } from "@/i18n/I18nProvider";
import type { FontKey } from "@/layout/fonts";
import type { StyleKey } from "@/layout/styles";
import { useTheme, type Mode } from "@/layout/theme/ThemeProvider";
import { useDismiss, useShell } from "./ShellProvider";

export function SettingsMenu() {
  const { t, lang, setLang } = useI18n();
  const { palette, setPalette, paletteOrder, paletteName, mode, setMode, style, setStyle, styleOrder, font, setFont, fontOrder } = useTheme();
  const { settingsOpen, setSettingsOpen } = useShell();
  const ref = useRef<HTMLDivElement>(null);  // button and menu: a click on either is not "outside"
  useDismiss(ref, settingsOpen, () => setSettingsOpen(false));

  return (
    <div ref={ref} className="menu-anchor">
      <button className="icon-btn" aria-label={t("nav.settings")} title={t("nav.settings")}
        aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}>
        <SettingsIcon size={18} />
      </button>
      {settingsOpen && (
        <div className="menu settings-menu settings-header" role="dialog" aria-label={t("settings.title")}>
          {MULTILINGUAL && (
            <label className="menu-section">
              <span className="eyebrow">{t("nav.language")}</span>
              <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
                {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          )}
          {paletteOrder.length > 1 && (
            <label className="menu-section">
              <span className="eyebrow">{t("nav.palette")}</span>
              <select className="select" value={palette} onChange={(e) => setPalette(e.target.value)}>
                {paletteOrder.map((k) => <option key={k} value={k}>{paletteName(k, lang)}</option>)}
              </select>
            </label>
          )}
          {styleOrder.length > 1 && (
            <label className="menu-section">
              <span className="eyebrow">{t("settings.style")}</span>
              <select className="select" value={style} onChange={(e) => setStyle(e.target.value as StyleKey)}>
                {styleOrder.map((k) => <option key={k} value={k}>{t(`style.${k}`)}</option>)}
              </select>
            </label>
          )}
          {fontOrder.length > 1 && (
            <label className="menu-section">
              <span className="eyebrow">{t("settings.font")}</span>
              <select className="select" value={font} onChange={(e) => setFont(e.target.value as FontKey)}>
                {fontOrder.map((k) => <option key={k} value={k}>{t(`font.${k}`)}</option>)}
              </select>
            </label>
          )}
          <label className="menu-section">
            <span className="eyebrow">{t("settings.theme")}</span>
            <select className="select" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="dark">{t("theme.dark")}</option>
              <option value="light">{t("theme.light")}</option>
            </select>
          </label>
          <p className="menu-section menu-note">{t("settings.note")}</p>
        </div>
      )}
    </div>
  );
}
