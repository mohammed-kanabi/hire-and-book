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
  const allKeys = new Set(LANGS.flatMap((l) => Object.keys(flat[l] || {})));
  for (const key of allKeys) {
    for (const lang of LANGS) {
      const v = flat[lang][key];
      if (v === undefined) {
        errors.push(`[${lang}/${ns}] missing key: ${key}`);
      } else if (typeof v === 'string' && v.trim() === '') {
        errors.push(`[${lang}/${ns}] empty value for key: ${key}`);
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
