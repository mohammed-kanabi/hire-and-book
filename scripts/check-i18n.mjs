#!/usr/bin/env node
// Fails if any locale is missing keys present in another locale, or has empty string values.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = join(__dirname, '..', 'src', 'i18n', 'locales');
const LANGS = ['en', 'ar', 'ckb'];

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

const errors = [];
const namespaces = new Set();
for (const lang of LANGS) {
  for (const f of readdirSync(join(LOCALES_DIR, lang))) {
    if (f.endsWith('.json')) namespaces.add(f);
  }
}

for (const ns of namespaces) {
  const flat = {};
  for (const lang of LANGS) {
    const path = join(LOCALES_DIR, lang, ns);
    try {
      flat[lang] = flatten(JSON.parse(readFileSync(path, 'utf8')));
    } catch (e) {
      errors.push(`[${lang}/${ns}] cannot read: ${e.message}`);
      flat[lang] = {};
    }
  }
  // i18next plural suffixes — each language declares its own plural forms,
  // so we compare base keys and require at least one plural form per language.
  const PLURAL_SUFFIXES = ['_zero', '_one', '_two', '_few', '_many', '_other'];
  const stripPlural = (k) => {
    for (const s of PLURAL_SUFFIXES) if (k.endsWith(s)) return { base: k.slice(0, -s.length), plural: true };
    return { base: k, plural: false };
  };

  const baseKeys = new Map(); // base -> { plural: bool, langs: Set }
  for (const lang of LANGS) {
    for (const key of Object.keys(flat[lang])) {
      const { base, plural } = stripPlural(key);
      if (!baseKeys.has(base)) baseKeys.set(base, { plural: false, langs: new Set() });
      const entry = baseKeys.get(base);
      if (plural) entry.plural = true;
      entry.langs.add(lang);

      const v = flat[lang][key];
      if (typeof v === 'string' && v.trim() === '') {
        errors.push(`[${lang}/${ns}] empty value for key: ${key}`);
      }
    }
  }

  // Placeholder consistency: {{var}} tokens must match across languages for the same key.
  const PLACEHOLDER_RE = /\{\{\s*([^{}\s]+?)\s*(?:,[^{}]*)?\}\}/g;
  const extractPlaceholders = (s) => {
    if (typeof s !== 'string') return null;
    const set = new Set();
    for (const m of s.matchAll(PLACEHOLDER_RE)) set.add(m[1]);
    return set;
  };
  const allKeys = new Set();
  for (const lang of LANGS) for (const k of Object.keys(flat[lang])) allKeys.add(k);
  for (const key of allKeys) {
    const perLang = {};
    for (const lang of LANGS) {
      const ph = extractPlaceholders(flat[lang][key]);
      if (ph) perLang[lang] = ph;
    }
    const langs = Object.keys(perLang);
    if (langs.length < 2) continue;
    const ref = perLang[langs[0]];
    for (let i = 1; i < langs.length; i++) {
      const cur = perLang[langs[i]];
      const missing = [...ref].filter((p) => !cur.has(p));
      const extra = [...cur].filter((p) => !ref.has(p));
      if (missing.length || extra.length) {
        errors.push(
          `[${ns}] placeholder mismatch for key "${key}" between ${langs[0]} and ${langs[i]}: ` +
            `${langs[0]}={${[...ref].join(',')}} ${langs[i]}={${[...cur].join(',')}}`,
        );
      }
    }
  }
  for (const [base, { plural, langs }] of baseKeys) {
    for (const lang of LANGS) {
      if (langs.has(lang)) continue;
      if (plural) {
        // require at least one plural form for this base in this language
        const hasAny = Object.keys(flat[lang]).some(
          (k) => stripPlural(k).base === base,
        );
        if (!hasAny) errors.push(`[${lang}/${ns}] missing plural key: ${base}_*`);
      } else {
        errors.push(`[${lang}/${ns}] missing key: ${base}`);
      }
    }
  }
}

if (errors.length) {
  console.error(`\n❌ i18n check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):\n`);
  for (const e of errors) console.error('  - ' + e);
  console.error('');
  process.exit(1);
}
console.log(`✅ i18n check passed for [${LANGS.join(', ')}] across ${namespaces.size} namespace(s).`);
