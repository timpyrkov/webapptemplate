"use client";
/** Header button: shown only while password protection is on and the visitor is signed in. */
import { LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";

/** Asked once per page load: signing in or out reloads the page anyway. */
let status: Promise<boolean> | null = null;
const signedInStatus = () => (status ??= fetch("/api/auth/status")
  .then((r) => r.json()).then((s: { signedIn?: boolean }) => !!s.signedIn).catch(() => false));

export function LogoutButton() {
  const { t } = useI18n();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let live = true;
    void signedInStatus().then((s) => { if (live) setSignedIn(s); });
    return () => { live = false; };
  }, []);
  if (!signedIn) return null;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.replace("/login");
  };
  return (
    <button className="icon-btn" onClick={logout} aria-label={t("auth.logout")} title={t("auth.logout")}>
      <LogOut size={18} />
    </button>
  );
}
