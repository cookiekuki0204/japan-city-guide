/**
 * 번역이 빠진 자리를 뽑아 작업 파일로 저장한다.
 *   node scripts/i18n/extract.mjs <파일명> <작업파일>
 *
 * 같은 한국어가 여러 군데 나오면 한 줄로 묶는다 — 같은 카페가 여러 명소에 붙어
 * 있는 경우가 많아, 묶지 않으면 같은 문장을 몇 번씩 옮기게 된다.
 * 화면에는 번호와 원문만 찍어 읽기 좋게 한다.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { guideGaps, simpleGaps } from './fields.mjs';

const [, , name, workPath] = process.argv;
const dirs = ['season-guides', 'cities', 'neighborhoods'];
let path = null;
for (const d of dirs) {
  try { readFileSync(`src/content/${d}/${name}`); path = `src/content/${d}/${name}`; break; } catch {}
}
if (!path) throw new Error(`못 찾음: ${name}`);

const doc = JSON.parse(readFileSync(path, 'utf8'));
const gaps = doc.spots || doc.events
  ? [...guideGaps(doc)]
  : [...simpleGaps(doc, ['name', 'title', 'tagline', 'blurb', 'description', 'intro'])];

const byText = new Map();
for (const g of gaps) {
  const key = JSON.stringify(g.ko);
  if (!byText.has(key)) byText.set(key, { ko: g.ko, paths: [] });
  byText.get(key).paths.push(g.path);
}

const items = [...byText.values()].map((v, i) => ({ id: i + 1, ...v }));
writeFileSync(workPath, JSON.stringify({ file: name, items }, null, 1));

for (const it of items) {
  const ko = Array.isArray(it.ko) ? it.ko.join(' ⏐ ') : it.ko;
  const dup = it.paths.length > 1 ? ` (${it.paths.length}곳)` : '';
  const kind = it.paths[0].replace(/\.\d+/g, '').replace(/^spots\.|^events\./, '');
  console.log(`${String(it.id).padStart(3)}\t${kind}${dup}\t${ko}`);
}
console.error(`\n${name}: 고유 ${items.length}건`);
