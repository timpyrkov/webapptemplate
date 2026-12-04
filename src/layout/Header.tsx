"use client";
/** Persistent header: name, one-line description, global settings and panel toggles. */
import { Globe, Moon, PanelLeft, PanelRight, Sun } from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/auth/LogoutButton";
import { LANGS, MULTILINGUAL, useI18n, type Lang } from "@/i18n/I18nProvider";
import { useTheme } from "@/layout/theme/ThemeProvider";
import { SettingsMenu } from "./SettingsMenu";
import { useShell } from "./ShellProvider";

/** `bare`: a page without side panels (sign-in), so no panel toggles. */
export function Header({ bare = false }: { bare?: boolean }) {
  const { t, lang, setLang } = useI18n();
  const { mode, toggleMode, palette, setPalette, paletteOrder, paletteName } = useTheme();
  const { panels, toggleable, togglePanel, setAboutOpen } = useShell();

  return (
    <header className="header">
      <Link href="/" className="brand-name">{t("app.name")}</Link>
      <button className="brand-tagline" onClick={() => setAboutOpen(true)} title={t("about.title")}>
        {t("app.tagline")}
      </button>
      <nav className="controls" aria-label={t("nav.settings")}>
        {MULTILINGUAL && (
          <label className="control-select hide-narrow" title={t("nav.language")}>
            <Globe size={16} aria-hidden />
            <select className="select select-bare" aria-label={t("nav.language")} value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}>
              {Object.entries(LANGS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        )}
        {paletteOrder.length > 1 && (
          <label className="control-select hide-narrow" title={t("nav.palette")}>
            <span className="palette-dot" aria-hidden />
            <select className="select select-bare" aria-label={t("nav.palette")} value={palette}
              onChange={(e) => setPalette(e.target.value)}>
              {paletteOrder.map((k) => <option key={k} value={k}>{paletteName(k, lang)}</option>)}
            </select>
          </label>
        )}
        <button className="icon-btn" onClick={toggleMode} aria-label={t("nav.theme")}
          title={mode === "dark" ? t("theme.light") : t("theme.dark")}>
          {mode === "dark" ? <Moon size={18} /> : <Sun size={18} />}
        </button>
        <SettingsMenu />
        {!bare && toggleable.left && (
          <button className="icon-btn" aria-label={t("nav.toggleLeft")} title={t("nav.toggleLeft")}
            aria-pressed={panels.left} onClick={() => togglePanel("left")}>
            <PanelLeft size={18} />
          </button>
        )}
        {!bare && toggleable.right && (
          <button className="icon-btn" aria-label={t("nav.toggleRight")} title={t("nav.toggleRight")}
            aria-pressed={panels.right} onClick={() => togglePanel("right")}>
            <PanelRight size={18} />
          </button>
        )}
        {/* password protection (src/auth): delete this line and the import to remove it */}
        {!bare && <LogoutButton />}
      </nav>
    </header>
  );
}
