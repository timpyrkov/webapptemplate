/**
 * A value kept in localStorage that React components can subscribe to.
 *
 * `use()` is built on useSyncExternalStore, so the server render and hydration see
 * `serverValue` and the browser's saved choice arrives right after, without a hydration
 * mismatch and without setting state inside an effect. Writes notify every subscriber, and
 * other tabs follow through the `storage` event. If storage is unavailable (private mode,
 * blocked cookies) the value still works for this page, from memory.
 */
import { useSyncExternalStore } from "react";

/** Prefix of every localStorage key this app writes; change it once per project. */
export const STORAGE_PREFIX = "webapptemplate";
export const storageKey = (name: string) => `${STORAGE_PREFIX}.${name}`;

export function createStoredValue<T>(key: string, parse: (raw: string | null) => T, serverValue: T) {
  const listeners = new Set<() => void>();
  let memory: string | null = null;  // fallback when localStorage throws
  let cache: { raw: string | null; value: T } | null = null;

  const readRaw = (): string | null => {
    try { return localStorage.getItem(key) ?? memory; } catch { return memory; }
  };
  // Snapshots must be stable between calls while nothing changed, so parse once per raw value.
  const getSnapshot = (): T => {
    const raw = readRaw();
    if (!cache || cache.raw !== raw) cache = { raw, value: parse(raw) };
    return cache.value;
  };
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    const onStorage = (e: StorageEvent) => { if (e.key === key) notify(); };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(notify); window.removeEventListener("storage", onStorage); };
  };

  return {
    use: (): T => useSyncExternalStore(subscribe, getSnapshot, () => serverValue),
    /** Current value outside React (event handlers). */
    get: getSnapshot,
    write: (raw: string) => {
      memory = raw;
      try { localStorage.setItem(key, raw); } catch { /* keep it in memory */ }
      listeners.forEach((notify) => notify());
    },
  };
}

/**
 * A flat settings object saved as JSON. Each saved field is kept only if it has the same type as
 * its default (so an old or hand-edited entry cannot break the app), then passed through
 * `clean` (clamp numbers and so on). Missing fields take their defaults, so new settings can be
 * added without a migration. `set` merges a partial update.
 */
export function createStoredSettings<T extends Record<string, unknown>>(name: string, defaults: T, clean: (v: T) => T = (v) => v) {
  const store = createStoredValue<T>(storageKey(name), (raw) => {
    try {
      const saved = JSON.parse(raw ?? "null") as Record<string, unknown> | null;
      if (!saved || typeof saved !== "object") return defaults;
      const merged = { ...defaults };
      for (const k of Object.keys(defaults) as (keyof T)[]) {
        if (typeof saved[k as string] === typeof defaults[k]) merged[k] = saved[k as string] as T[keyof T];
      }
      return clean(merged);
    } catch { return defaults; }
  }, defaults);
  return {
    use: store.use,
    set: (changes: Partial<T>) => store.write(JSON.stringify({ ...store.get(), ...changes })),
    reset: () => store.write(JSON.stringify(defaults)),
  };
}
