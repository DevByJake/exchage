// i18n consistency check (MASTER.md §4d): `npm run i18n:check`.
// Every locale must have exactly the same keys as English, every message the
// same ICU arguments ({name}, {count}…) and the same rich-text tags (<b>…</b>).
// Exits 1 on any problem so it can gate CI.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "src", "messages");
const SOURCE = "en";
const locales = readdirSync(root).filter((d) => d !== SOURCE);
const namespaces = readdirSync(join(root, SOURCE)).filter((f) => f.endsWith(".json"));

/** Flatten to { "a.b.c": "text" }. Arrays are not allowed (use id-keyed objects). */
function flatten(obj, prefix, out, problems, where) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) problems.push(`${where}: "${key}" is an array; use an object keyed by id`);
    else if (v && typeof v === "object") flatten(v, key, out, problems, where);
    else out[key] = String(v);
  }
  return out;
}

/** ICU argument names ({name}, {count, plural…}, nested ones too) and rich-text tag names. */
function signature(message) {
  const args = new Set([...message.matchAll(/\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*[,}]/g)].map((m) => m[1]));
  const tags = new Set([...message.matchAll(/<\/?([A-Za-z][\w-]*)>/g)].map((m) => m[1]));
  return { args: [...args].sort().join(","), tags: [...tags].sort().join(",") };
}

const problems = [];
let total = 0;
for (const ns of namespaces) {
  const read = (locale) => JSON.parse(readFileSync(join(root, locale, ns), "utf8"));
  const source = flatten(read(SOURCE), "", {}, problems, `${SOURCE}/${ns}`);
  total += Object.keys(source).length;
  for (const locale of locales) {
    let target;
    try {
      target = flatten(read(locale), "", {}, problems, `${locale}/${ns}`);
    } catch (e) {
      problems.push(`${locale}/${ns}: ${e.message}`);
      continue;
    }
    for (const key of Object.keys(source)) {
      if (!(key in target)) problems.push(`${locale}/${ns}: missing "${key}"`);
      else {
        const a = signature(source[key]);
        const b = signature(target[key]);
        if (a.args !== b.args) problems.push(`${locale}/${ns}: "${key}" arguments {${b.args}} ≠ en {${a.args}}`);
        if (a.tags !== b.tags) problems.push(`${locale}/${ns}: "${key}" tags <${b.tags}> ≠ en <${a.tags}>`);
        if (!target[key].trim()) problems.push(`${locale}/${ns}: "${key}" is empty`);
      }
    }
    for (const key of Object.keys(target)) if (!(key in source)) problems.push(`${locale}/${ns}: extra "${key}" (not in en)`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n✖ ${problems.length} i18n problem(s)`);
  process.exit(1);
}
console.log(`✓ ${total} messages × ${locales.length + 1} locales (${[SOURCE, ...locales].join(", ")}) are consistent`);
