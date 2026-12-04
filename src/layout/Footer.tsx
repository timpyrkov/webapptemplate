"use client";
/** One-line disclaimer on every screen, with the full text in About. */
import { useI18n } from "@/i18n/I18nProvider";
import { useShell } from "./ShellProvider";

export function Footer() {
  const { t } = useI18n();
  const { setAboutOpen } = useShell();
  return (
    <footer className="footer">
      <span>{t("footer.short")}</span>{" "}
      <button className="link-btn" onClick={() => setAboutOpen(true)}>{t("footer.more")}</button>
    </footer>
  );
}
