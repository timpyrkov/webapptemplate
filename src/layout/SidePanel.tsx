"use client";
/** Frame of a side panel: heading (i18n key panel.left / panel.right) and a scrollable body. */
import type { ReactNode } from "react";
import { useI18n } from "@/i18n/I18nProvider";

export function SidePanel({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  const { t } = useI18n();
  const title = t(`panel.${side}`);
  return (
    <aside className={`${side}-panel`} aria-label={title}>
      <div className="panel-heading"><span className="eyebrow">{title}</span></div>
      <div className="panel-scroll">{children}</div>
    </aside>
  );
}
