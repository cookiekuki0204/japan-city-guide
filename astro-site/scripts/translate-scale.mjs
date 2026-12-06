/**
 * 행사 규모(scale)는 "10,000발", "대규모", "120,000발 · 60분" 같은
 * 정형화된 짧은 표현이라 손으로 옮길 이유가 없다. 규칙으로 바꾼다.
 *
 * 일본어는 만 단위를 쓰는 편이 자연스럽다 — 10,000발 → 1万発.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const GUIDES = 'src/content/season-guides';

/** 낱말 그대로 옮기는 것들 */
const WORDS = {
  '대규모': ['Large', '大規模'],
  '중규모': ['Medium', '中規模'],
  '소규모': ['Small', '小規模'],
  '일본 최대급': ['Among the largest in Japan', '日本最大級'],
};

/** 10000 → 1万 / 12000 → 1万2千 — 일본어의 수 표기로 */
function toJaCount(n) {
  if (n < 10000) return n.toLocaleString('en-US');
  const man = Math.floor(n / 10000);
  const rest = n % 10000;
  if (rest === 0) return `${man}万`;
  if (rest % 1000 === 0) return `${man}万${rest / 1000}千`;
  return `${man}万${rest.toLocaleString('en-US')}`;
}

/** 조각 하나를 [영어, 일본어] 로 */
function piece(part) {
  const t = part.trim();
  if (WORDS[t]) return WORDS[t];

  const shells = t.match(/^([\d,]+)발$/);
  if (shells) {
    const n = Number(shells[1].replace(/,/g, ''));
    return [`${n.toLocaleString('en-US')} shells`, `${toJaCount(n)}発`];
  }
  const mins = t.match(/^(\d+)분$/);
  if (mins) return [`${mins[1]} min`, `${mins[1]}分`];

  const venues = t.match(/^(\d+)개 회장$/);
  if (venues) return [`${venues[1]} venues`, `${venues[1]}会場`];

  return null; // 규칙에 없는 표현은 손대지 않는다
}

let filled = 0;
const unknown = new Set();

for (const file of readdirSync(GUIDES).filter((f) => f.endsWith('.json'))) {
  const p = join(GUIDES, file);
  const data = JSON.parse(readFileSync(p, 'utf8'));
  let touched = false;

  for (const ev of data.events ?? []) {
    if (!ev.scale) continue;
    const parts = ev.scale.split('·');
    const out = parts.map(piece);
    if (out.some((x) => x === null)) {
      unknown.add(ev.scale);
      continue;
    }
    const en = out.map((x) => x[0]).join(' · ');
    const ja = out.map((x) => x[1]).join('・');
    for (const [locale, value] of [['en', en], ['ja', ja]]) {
      ev.i18n ??= {};
      ev.i18n[locale] ??= {};
      if (ev.i18n[locale].scale !== value) {
        ev.i18n[locale].scale = value;
        touched = true;
        filled++;
      }
    }
  }
  if (touched) writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

console.log(`규모 표기 ${filled}개 필드 채움`);
if (unknown.size) {
  console.log('규칙에 없어 넘어간 표현:');
  for (const u of unknown) console.log('  -', u);
}
