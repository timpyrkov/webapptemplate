"use client";
/** Sign-in card shown at /login while password protection is on. */
import { useState, type FormEvent } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import "./auth.css";

/** Only same-site paths, so ?next= cannot send anyone to another site. */
function nextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next") ?? "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export function LoginScreen() {
  const { t } = useI18n();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("busy");
    const res = await fetch("/api/auth/login", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }),
    }).catch(() => null);
    if (res?.ok) window.location.replace(nextPath());  // full load, so the proxy sees the new cookie
    else setState("error");
  };

  return (
    <div className="login-screen">
      <form className="card login-card" onSubmit={submit}>
        <h2>{t("auth.title")}</h2>
        <p className="muted small">{t("auth.hint")}</p>
        <label>{t("auth.username")}
          <input className="input" name="username" autoComplete="username" autoFocus required value={username}
            onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label>{t("auth.password")}
          <input className="input" name="password" type="password" autoComplete="current-password" required value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        {state === "error" && <p className="error small" role="alert">{t("auth.error")}</p>}
        <button className="btn btn-primary login-submit" disabled={state === "busy"}>{t("auth.submit")}</button>
      </form>
    </div>
  );
}
