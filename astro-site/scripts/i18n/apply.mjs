/**
 * 번역을 콘텐츠에 써 넣는다.
 *   node scripts/i18n/apply.mjs <작업파일> <번역파일>
 *
 * 번역 파일은 [{ "id": 1, "en": "...", "ja": "..." }] 꼴.
 * 원문이 그대로 들어오면 번역한 게 아니므로 거른다 — 그대로 넣으면
 * 번역이 있는 것처럼 보여서 빠진 자리를 다시 찾을 수 없게 된다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, LANGS } from './fields.mjs';

const [, , workPath, transPath] = process.argv;
const work = JSON.parse(readFileSync(workPath, 'utf8'));
const trans = JSON.parse(readFileSync(transPath, 'utf8'));

const dirs = ['season-guides', 'cities', 'neighborhoods'];
let path = null;
for (const d of dirs) {
  try { readFileSync(`src/content/${d}/${work.file}`); path = `src/content/${d}/${work.file}`; break; } catch {}
}
if (!path) throw new Error(`못 찾음: ${work.file}`);

const doc = JSON.parse(readFileSync(path, 'utf8'));
const byId = new Map(work.items.map((it) => [it.id, it]));

let wrote = 0;
const problems = [];
for (const t of trans) {
  const item = byId.get(t.id);
  if (!item) { problems.push(`#${t.id} 작업 목록에 없음`); continue; }
  for (const lang of LANGS) {
    const v = t[lang];
    if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) {
      problems.push(`#${t.id}/${lang} 비어 있음`);
      continue;
    }
    if (Array.isArray(item.ko) !== Array.isArray(v)) {
      problems.push(`#${t.id}/${lang} 꼴이 다름 (원문은 ${Array.isArray(item.ko) ? '목록' : '글'})`);
      continue;
    }
    if (Array.isArray(v) && v.length !== item.ko.length) {
      problems.push(`#${t.id}/${lang} 목록 길이 ${v.length} ≠ 원문 ${item.ko.length}`);
      continue;
    }
    if (JSON.stringify(v) === JSON.stringify(item.ko)) {
      problems.push(`#${t.id}/${lang} 원문과 동일`);
      continue;
    }
    for (const p of item.paths) {
      const { node, field } = resolve(doc, p);
      node.i18n ??= {};
      node.i18n[lang] = { ...node.i18n[lang], [field]: v };
      wrote++;
    }
  }
}

const missing = work.items.filter((it) => !trans.some((t) => t.id === it.id));
writeFileSync(path, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`${work.file}: ${wrote}자리 기록`);
if (missing.length) console.log(`  번역이 안 온 항목 ${missing.length}건: ${missing.map((m) => m.id).join(', ')}`);
for (const p of problems) console.log('  ⚠️ ', p);
