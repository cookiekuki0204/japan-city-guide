/**
 * scripts/translations/<파일>.mjs 의 번역을 콘텐츠 JSON 에 얹는다.
 * 한국어 원문은 건드리지 않고 각 항목의 i18n 아래에만 쓴다.
 *
 *   node scripts/apply-translations.mjs tokyo-sakura
 *   node scripts/apply-translations.mjs            (있는 것 전부)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TR_DIR = path.join(ROOT, 'scripts/translations');
const GUIDES = path.join(ROOT, 'src/content/season-guides');
const LOCALES = ['en', 'ja'];

const only = process.argv[2];
const files = fs
  .readdirSync(TR_DIR)
  .filter((f) => f.endsWith('.mjs'))
  // 앞에 밑줄이 붙은 것은 공용 사전 — 번역 대상 파일이 아니다
  .filter((f) => !f.startsWith('_'))
  .filter((f) => !only || f === `${only}.mjs`);

if (!files.length) {
  console.error(only ? `번역 파일이 없습니다: ${only}.mjs` : '번역 파일이 없습니다');
  process.exit(1);
}

/** i18n 주머니에 값을 넣는다. 빈 값은 넣지 않아 폴백이 살아 있게 한다. */
function put(target, locale, fields) {
  if (!fields) return 0;
  let n = 0;
  target.i18n ??= {};
  target.i18n[locale] ??= {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' && !v.trim()) continue;
    if (Array.isArray(v) && !v.length) continue;
    target.i18n[locale][k] = v;
    n++;
  }
  return n;
}

for (const file of files) {
  const key = file.replace('.mjs', '');
  const mod = await import(path.join(TR_DIR, file));
  const target = path.join(GUIDES, `${key}.json`);
  if (!fs.existsSync(target)) {
    console.error(`  대상 없음: ${key}.json`);
    continue;
  }
  const data = JSON.parse(fs.readFileSync(target, 'utf8'));
  let count = 0;
  const missing = [];

  for (const locale of LOCALES) {
    count += put(data, locale, mod.guide?.[locale]);
  }

  for (const spot of data.spots ?? []) {
    const t = mod.spots?.[spot.id];
    if (!t) {
      missing.push(spot.id);
      continue;
    }
    for (const locale of LOCALES) {
      const fields = { ...(t[locale] ?? {}) };
      // 되풀이되는 낱말은 공용 사전에서 채운다
      const vi = LOCALES.indexOf(locale);
      if (mod.vocab?.vibe?.[spot.vibe]) fields.vibe ??= mod.vocab.vibe[spot.vibe][vi];
      if (mod.vocab?.crowd?.[spot.crowd]) fields.crowd ??= mod.vocab.crowd[spot.crowd][vi];
      count += put(spot, locale, fields);
    }
  }

  for (const ev of data.events ?? []) {
    const t = mod.events?.[ev.id];
    if (!t) { missing.push(ev.id); continue; }
    for (const locale of LOCALES) count += put(ev, locale, t[locale]);
  }

  fs.writeFileSync(target, JSON.stringify(data, null, 2) + '\n');
  console.log(`  ${key}: ${count}개 필드 적용${missing.length ? ` · 번역 없음 ${missing.length}건 (${missing.join(', ')})` : ''}`);
}
