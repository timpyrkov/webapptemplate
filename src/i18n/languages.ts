/**
 * Supported languages: the only list to edit. English is required (every string falls back to it);
 * the others can be removed or added freely: one line here plus one JSON file. A language file
 * may be partial: missing strings show in English (`npm run i18n:check` lists them).
 * Each language is named in itself.
 */
import en from "./en.json";
import de from "./de.json";
import es from "./es.json";
import fr from "./fr.json";
import it from "./it.json";
import ja from "./ja.json";
import ko from "./ko.json";
import ru from "./ru.json";
import zh from "./zh.json";

export type Key = keyof typeof en;
export type Dict = Partial<Record<Key, string>>;
interface Language { name: string; dict: Dict }

export const LANGUAGES = {
  en: { name: "English", dict: en },
  es: { name: "Español", dict: es },
  it: { name: "Italiano", dict: it },
  fr: { name: "Français", dict: fr },
  de: { name: "Deutsch", dict: de },
  ru: { name: "Русский", dict: ru },
  ko: { name: "한국어", dict: ko },
  ja: { name: "日本語", dict: ja },
  zh: { name: "中文", dict: zh },
} satisfies { en: { name: string; dict: Record<Key, string> } } & Record<string, Language>;

export type Lang = keyof typeof LANGUAGES;
export const FALLBACK: Lang = "en";
