/**
 * 1차에서 빠진 자리를 뽑는다.  node scripts/i18n/extract2.mjs <파일명> <작업파일>
 *
 * 1차는 항목마다 같은 이름의 필드를 번역했지만, 여기 모은 것들은 꼴이 다르다.
 *  - 행사 장소는 event.venue.name 에 있는데 화면은 event.i18n.<lang>.venueName 을 본다(EventCard).
 *    그래서 읽는 자리와 쓰는 자리가 어긋나, 평평하게 편 이름으로 넣는다.
 *  - 동네의 코스·요약·가게는 객체 배열이라 통째로 옮겨야 한다.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const [, , name, workPath] = process.argv;
const dirs = ['season-guides', 'cities', 'neighborhoods'];
let path = null;
for (const d of dirs) {
  try { readFileSync(`src/content/${d}/${name}`); path = `src/content/${d}/${name}`; break; } catch {}
}
if (!path) throw new Error(`못 찾음: ${name}`);
const doc = JSON.parse(readFileSync(path, 'utf8'));

const hasKo = (v) => typeof v === 'string' && /[가-힣]/.test(v);
const deepKo = (v) => JSON.stringify(v ?? '').match(/[가-힣]/) !== null;
const items = [];
const add = (target, key, value) => {
  const have = doc.i18n?.[ 'en' ]; // 자리표시 — 실제 판정은 아래에서
  items.push({ id: items.length + 1, target, key, ko: value });
};

/* 행사: 장소 이름·가는 길은 평평하게, 태그와 주기 설명은 그대로 */
(doc.events ?? []).forEach((e, i) => {
  const t = `events.${i}`;
  const miss = (k) => !e.i18n?.en?.[k] || !e.i18n?.ja?.[k];
  if (hasKo(e.venue?.name) && miss('venueName')) items.push({ id: 0, target: t, key: 'venueName', ko: e.venue.name });
  if (hasKo(e.venue?.access) && miss('venueAccess')) items.push({ id: 0, target: t, key: 'venueAccess', ko: e.venue.access });
  if ((e.tags ?? []).some(hasKo) && miss('tags')) items.push({ id: 0, target: t, key: 'tags', ko: e.tags });
  for (const k of ['majorLabel', 'minorLabel', 'majorNote', 'minorNote']) {
    if (hasKo(e.cycle?.[k]) && miss(`cycle${k[0].toUpperCase()}${k.slice(1)}`)) {
      items.push({ id: 0, target: t, key: `cycle${k[0].toUpperCase()}${k.slice(1)}`, ko: e.cycle[k] });
    }
  }
});

/* 동네: 객체 배열은 통째로 */
for (const k of ['facts', 'route', 'seasons', 'cafes', 'restaurants']) {
  const v = doc[k];
  if (!Array.isArray(v) || v.length === 0) continue;
  if (!deepKo(v)) continue;
  if (doc.i18n?.en?.[k] && doc.i18n?.ja?.[k]) continue;
  items.push({ id: 0, target: '', key: k, ko: v });
}

items.forEach((it, i) => (it.id = i + 1));
writeFileSync(workPath, JSON.stringify({ file: name, items }, null, 1));
for (const it of items) {
  console.log(`${String(it.id).padStart(3)}\t${it.target || '(문서)'}.${it.key}\n       ${JSON.stringify(it.ko)}`);
}
console.error(`\n${name}: ${items.length}건`);
