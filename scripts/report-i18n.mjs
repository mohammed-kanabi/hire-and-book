#!/usr/bin/env node
// Prints a full i18n report: missing keys, empty values, placeholder mismatches.
// Never fails the build — always exits 0.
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

function cyan(s) { return `\x1b[36m${s}\x1b[0m`; }
function green(s) { return `\x1b[32m${s}\x1b[0m`; }
function red(s) { return `\x1b[31m${s}\x1b[0m`; }
function yellow(s) { return `\x1b[33m${s}\x1b[0m`; }
function gray(s) { return `\x1b[90m${s}\x1b[0m`; }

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

// ── Report ──
const LABEL = {
  parse: 'parse error',
  empty: 'empty value',
  missing: 'missing key',
  'missing-plural': 'missing plural forms',
  placeholder: 'placeholder mismatch',
};

console.log(cyan('\n📊 i18n Report'));
console.log(gray(`Languages: ${LANGS.join(', ')} | Namespaces: ${namespaces.size}\n`));

// Summary counts
const counts = { parse: 0, empty: 0, missing: 0, 'missing-plural': 0, placeholder: 0, ok: 0 };
const byNs = new Map();
for (const i of issues) {
  counts[i.type]++;
  if (!byNs.has(i.ns)) byNs.set(i.ns, new Map());
  const m = byNs.get(i.ns);
  if (!m.has(i.key)) m.set(i.key, []);
  m.get(i.key).push(i);
}

if (!issues.length) {
  console.log(green('✅ All i18n checks passed. No issues found.\n'));
} else {
  console.log(red(`❌ ${issues.length} issue${issues.length === 1 ? '' : 's'} found:\n`));
  for (const [ns, keys] of byNs) {
    console.log(`── ${ns} ──`);
    for (const [key, list] of keys) {
      console.log(`  • ${key}`);
      for (const it of list) {
        const paths = it.langs.map((l) => localePath(l, ns)).join(', ');
        console.log(`      [${LABEL[it.type]}] ${yellow(it.langs.join(', '))}`);
        console.log(`        files: ${gray(paths)}`);
        if (it.detail) console.log(`        ${gray(it.detail)}`);
      }
    }
    console.log('');
  }
}

// Totals bar
const total = issues.length;
const parts = [
  total === 0 ? green('0 issues') : red(`${total} issues`),
  counts.missing ? yellow(`${counts.missing} missing`) : gray('0 missing'),
  counts['missing-plural'] ? yellow(`${counts['missing-plural']} missing-plural`) : gray('0 missing-plural'),
  counts.empty ? yellow(`${counts.empty} empty`) : gray('0 empty'),
  counts.placeholder ? yellow(`${counts.placeholder} placeholder`) : gray('0 placeholder'),
  counts.parse ? yellow(`${counts.parse} parse`) : gray('0 parse'),
].join(' | ');

console.log(`Totals: ${parts}\n`);

process.exit(0);
