"use client";
/** About: the longer description and the full disclaimer. */
import { ExternalLink, X } from "lucide-react";
import { useRef } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { project } from "@/project";
import { useFocusTrap } from "@/layout/lib/useFocusTrap";
import { useDismiss, useShell } from "./ShellProvider";

export function AboutDialog() {
  const { t } = useI18n();
  const { aboutOpen, setAboutOpen } = useShell();
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, aboutOpen, () => setAboutOpen(false));
  useFocusTrap(ref, aboutOpen);
  if (!aboutOpen) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <div ref={ref} className="modal about" role="dialog" aria-modal="true" aria-labelledby="about-title">
        <div className="about-head">
          <h2 id="about-title">{t("about.title")}</h2>
          <button className="icon-btn" aria-label={t("about.close")} onClick={() => setAboutOpen(false)}><X size={18} /></button>
        </div>
        <p>{t("about.body")}</p>
        <h3>{t("about.disclaimer")}</h3>
        <p className="muted small">{t("disclaimer.full")}</p>
        {project.sourceUrl && (
          <p className="about-source small">
            <ExternalLink size={14} aria-hidden />{" "}
            <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer">{t("about.source")}</a>
          </p>
        )}
      </div>
    </div>
  );
}
