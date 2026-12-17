/**
 * Supported languages: the only list to edit. English is required (every string falls back to it);
 * others can be added or removed freely: one line here plus one JSON file. A language file
 * may be partial: missing strings show in English (`npm run i18n:check` lists them).
 * Each language is named in itself.
 */
import en from "./en.json";
import ru from "./ru.json";

export type Key = keyof typeof en;
export type Dict = Partial<Record<Key, string>>;
interface Language { name: string; dict: Dict }

export const LANGUAGES = {
  en: { name: "English", dict: en },
  ru: { name: "Русский", dict: ru },
} satisfies { en: { name: string; dict: Record<Key, string> } } & Record<string, Language>;

export type Lang = keyof typeof LANGUAGES;
export const FALLBACK: Lang = "en";
