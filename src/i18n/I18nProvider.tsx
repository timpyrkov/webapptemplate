"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { createStoredValue, storageKey } from "@/layout/lib/storedValue";
import { FALLBACK, LANGUAGES, type Dict, type Lang } from "./languages";

export type { Lang } from "./languages";
/** Language code → its own name, in the order of `LANGUAGES`. */
export const LANGS = Object.fromEntries(Object.entries(LANGUAGES).map(([k, v]) => [k, v.name])) as Record<Lang, string>;
/** More than one language: otherwise the language pickers are hidden. */
export const MULTILINGUAL = Object.keys(LANGUAGES).length > 1;

const isLang = (l: string): l is Lang => l in LANGUAGES;

/** The browser's preferred languages, first exact ("pt-BR"), then base ("pt"), else English. */
function browserLang(): Lang {
  if (typeof navigator === "undefined") return FALLBACK;
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const p of prefs) {
    if (!p) continue;
    if (isLang(p)) return p;
    const base = p.split("-")[0].toLowerCase();
    if (isLang(base)) return base;
  }
  return FALLBACK;
}

/** Saved choice if still supported, else the browser's language, else English. */
const language = createStoredValue<Lang>(storageKey("lang"), (raw) => (raw && isLang(raw) ? raw : browserLang()), FALLBACK);

interface I18nCtx { lang: Lang; setLang: (l: Lang) => void; t: (key: string, vars?: Record<string, string | number>) => string }
const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const lang = language.use();
  useEffect(() => {
    document.documentElement.lang = lang;
    // Web Components with their own text (calendar month and day names) listen for this
    document.dispatchEvent(new CustomEvent("language-changed", { detail: { lang } }));
    // the language can change the interface font (Latin-only fonts), so canvas controls redraw
    document.dispatchEvent(new CustomEvent("palette-changed"));
  }, [lang]);
  const setLang = useCallback((l: Lang) => language.write(l), []);

  const t = useCallback((key: string, vars?: Record<string, string | number>) => {
    // a string missing (or left empty) in this language falls back to English, then to the key itself
    const k = key as keyof Dict;
    let s = (LANGUAGES[lang].dict as Dict)[k] || (LANGUAGES[FALLBACK].dict as Dict)[k] || key;
    if (vars) for (const [name, v] of Object.entries(vars)) s = s.replaceAll(`{${name}}`, String(v));
    return s;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18nCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n outside I18nProvider");
  return c;
}
