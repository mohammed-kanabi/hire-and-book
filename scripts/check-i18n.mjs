#!/usr/bin/env node
// Fails if any locale is missing keys present in another locale, has empty values,
// or has mismatched {{placeholders}} across languages.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const LOCALES_DIR = join(ROOT, 'src', 'i18n', 'locales');
const LANGS = ['en', 'ar', 'ckb'];
const PLURAL_SUFFIXES = ['_zero', '_one', '_two', '_few', '_many', '_other'];
const stripPlural = (k) => {
  for (const s of PLURAL_SUFFIXES) if (k.endsWith(s)) return { base: k.slice(0, -s.length), suffix: s };
  return { base: k, suffix: null };
};
const localePath = (lang, ns) => relative(ROOT, join(LOCALES_DIR, lang, ns));

function flatten(obj, prefix = '') {
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, key));
    else out[key] = v;
  }
  return out;
}

const issues = []; // { type, ns, key, langs, detail }
const namespaces = new Set();
for (const lang of LANGS)
  for (const f of readdirSync(join(LOCALES_DIR, lang))) if (f.endsWith('.json')) namespaces.add(f);

for (const ns of namespaces) {
  const flat = {};
  for (const lang of LANGS) {
    try {
      flat[lang] = flatten(JSON.parse(readFileSync(join(LOCALES_DIR, lang, ns), 'utf8')));
    } catch (e) {
      issues.push({ type: 'parse', ns, key: '-', langs: [lang], detail: e.message });
      flat[lang] = {};
    }
  }

  // base -> { suffixesByLang: { lang: Set<suffix|null> } }
  const baseKeys = new Map();
  for (const lang of LANGS) {
    for (const key of Object.keys(flat[lang])) {
      const { base, suffix } = stripPlural(key);
      if (!baseKeys.has(base)) baseKeys.set(base, { suffixesByLang: {} });
      const entry = baseKeys.get(base);
      (entry.suffixesByLang[lang] ??= new Set()).add(suffix);

      const v = flat[lang][key];
      if (typeof v === 'string' && v.trim() === '') {
        issues.push({ type: 'empty', ns, key, langs: [lang] });
      }
    }
  }

  // Missing keys / plural forms
  for (const [base, { suffixesByLang }] of baseKeys) {
    const isPlural = Object.values(suffixesByLang).some((set) => [...set].some((s) => s !== null));
    const presentLangs = LANGS.filter((l) => suffixesByLang[l]);
    const missingLangs = LANGS.filter((l) => !suffixesByLang[l]);
    if (missingLangs.length) {
      issues.push({
        type: isPlural ? 'missing-plural' : 'missing',
        ns,
        key: isPlural ? `${base}_*` : base,
        langs: missingLangs,
        detail: `present in: ${presentLangs.join(', ') || 'none'}`,
      });
    }
  }

  // Placeholder consistency
  const PLACEHOLDER_RE = /\{\{\s*([^{}\s]+?)\s*(?:,[^{}]*)?\}\}/g;
  const extract = (s) => {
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
      const ph = extract(flat[lang][key]);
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
        issues.push({
          type: 'placeholder',
          ns,
          key,
          langs: [langs[i]],
          detail:
            `${langs[0]} has {${[...ref].join(',') || '∅'}}, ` +
            `${langs[i]} has {${[...cur].join(',') || '∅'}}` +
            (missing.length ? ` — missing: ${missing.join(',')}` : '') +
            (extra.length ? ` — extra: ${extra.join(',')}` : ''),
        });
      }
    }
  }
}

if (issues.length) {
  // Group: ns -> key -> issues[]
  const byNs = new Map();
  for (const i of issues) {
    if (!byNs.has(i.ns)) byNs.set(i.ns, new Map());
    const m = byNs.get(i.ns);
    if (!m.has(i.key)) m.set(i.key, []);
    m.get(i.key).push(i);
  }

  const LABEL = {
    parse: 'parse error',
    empty: 'empty value',
    missing: 'missing key',
    'missing-plural': 'missing plural forms',
    placeholder: 'placeholder mismatch',
  };

  console.error(`\n❌ i18n check failed (${issues.length} issue${issues.length === 1 ? '' : 's'}):\n`);
  for (const [ns, keys] of byNs) {
    console.error(`── ${ns} ──`);
    for (const [key, list] of keys) {
      console.error(`  • ${key}`);
      for (const it of list) {
        const paths = it.langs.map((l) => localePath(l, ns)).join(', ');
        console.error(`      [${LABEL[it.type]}] ${it.langs.join(', ')}`);
        console.error(`        files: ${paths}`);
        if (it.detail) console.error(`        ${it.detail}`);
      }
    }
    console.error('');
  }
  process.exit(1);
}
console.log(`✅ i18n check passed for [${LANGS.join(', ')}] across ${namespaces.size} namespace(s).`);
