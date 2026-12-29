/** 2차 번역을 써 넣는다.  node scripts/i18n/apply2.mjs <작업파일> <번역파일> */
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
const doc = JSON.parse(readFileSync(path, 'utf8'));
const byId = new Map(work.items.map((it) => [it.id, it]));

let wrote = 0;
const problems = [];
for (const t of trans) {
  const item = byId.get(t.id);
  if (!item) { problems.push(`#${t.id} 목록에 없음`); continue; }
  /* target 이 빈 문자열이면 문서 자신에게 얹는다 */
  const node = item.target ? resolve(doc, `${item.target}.x`).node : doc;
  for (const lang of LANGS) {
    const v = t[lang];
    if (v === undefined || v === null) { problems.push(`#${t.id}/${lang} 비어 있음`); continue; }
    if (JSON.stringify(v) === JSON.stringify(item.ko)) { problems.push(`#${t.id}/${lang} 원문과 동일`); continue; }
    if (Array.isArray(item.ko) && (!Array.isArray(v) || v.length !== item.ko.length)) {
      problems.push(`#${t.id}/${lang} 목록 길이가 다름`); continue;
    }
    node.i18n ??= {};
    node.i18n[lang] = { ...node.i18n[lang], [item.key]: v };
    wrote++;
  }
}
const missing = work.items.filter((it) => !trans.some((t) => t.id === it.id));
writeFileSync(path, `${JSON.stringify(doc, null, 2)}\n`);
console.log(`${work.file}: ${wrote}자리 기록${missing.length ? `, 안 온 것 ${missing.map((m) => m.id).join(', ')}` : ''}`);
for (const p of problems) console.log('  ⚠️ ', p);
