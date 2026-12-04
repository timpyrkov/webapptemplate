// Compares every language file with en.json (the reference).
// Missing keys are not errors (those strings show in English); unknown keys are, as they are never used.
// Usage: npm run i18n:check
import { readdirSync, readFileSync } from "node:fs";

const dir = new URL("../src/i18n/", import.meta.url);
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), "utf8"));
const en = Object.keys(load("en.json"));
let unknown = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "en.json").sort()) {
  const keys = Object.keys(load(f));
  const missing = en.filter((k) => !keys.includes(k));
  const extra = keys.filter((k) => !en.includes(k));
  unknown += extra.length;
  console.log(`${f.padEnd(8)} ${keys.length - extra.length}/${en.length}` +
    (missing.length ? `  missing (shown in English): ${missing.join(", ")}` : "") +
    (extra.length ? `  NOT IN en.json: ${extra.join(", ")}` : ""));
}
process.exit(unknown ? 1 : 0);
