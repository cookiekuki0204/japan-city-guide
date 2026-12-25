/**
 * 검색어 표를 돌면서 후보 사진을 검수용 폴더에 받아 둔다.
 *
 * 콘텐츠를 바로 고치지 않는 이유: 검색어가 맞아도 다른 장소가 걸릴 수 있다.
 * 사람이 눈으로 확인한 뒤 wire.mjs 가 콘텐츠에 넣는다.
 */
import { writeFileSync, mkdirSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { search, download, creditOf } from './commons.mjs';
import { QUERIES, FALLBACK, FALLBACK2, FALLBACK3 } from './queries.mjs';

const STAGING = '.photo-staging';
const MANIFEST = `${STAGING}/manifest.json`;
/** 한 장소에서 받아 둘 후보 수 — 1번이 틀렸을 때 2번을 쓴다 */
const PER_PLACE = 3;

mkdirSync(STAGING, { recursive: true });
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

const only = process.argv.slice(2);
const entries = Object.entries(QUERIES).filter(([ko]) => !only.length || only.includes(ko));

let found = 0;
let missing = 0;

for (const [ko, { q, slug }] of entries) {
  if (manifest[ko]?.candidates?.length) {
    found++;
    continue; // 이미 받아 뒀다
  }

  let candidates = [];
  let used = q;
  try {
    candidates = await search(q, 10);
    // 좁은 검색어로 비면 장소 이름만으로 한 번 더 찾는다
    for (const next of [FALLBACK3[ko], FALLBACK[ko], FALLBACK2[ko]]) {
      if (candidates.length || !next) continue;
      used = next;
      candidates = await search(used, 10);
    }
  } catch (err) {
    console.log(`  ✗ ${ko} — 검색 실패: ${err.message}`);
    continue;
  }

  if (!candidates.length) {
    console.log(`  · ${ko} (${used}) — 쓸 수 있는 사진 없음`);
    missing++;
    manifest[ko] = { query: used, slug, candidates: [] };
    continue;
  }

  /* 검색어를 바꿔 다시 찾을 때, 같은 이름의 예전 파일이 남아 있으면
     내려받기를 건너뛰어 옛 사진이 그대로 쓰인다. 실제로 그 일이 있었다.
     이 장소의 후보 파일을 먼저 치운다. */
  for (const f of readdirSync(STAGING)) {
    if (new RegExp(`^${slug}_\\d+\\.`).test(f)) rmSync(`${STAGING}/${f}`);
  }

  const picked = [];
  for (const [i, c] of candidates.slice(0, PER_PLACE).entries()) {
    try {
      const file = await download(c, STAGING, `${slug}_${i + 1}`);
      picked.push({ ...c, file, credit: creditOf(c) });
    } catch (err) {
      console.log(`    (${c.title} 받기 실패: ${err.message})`);
    }
  }

  manifest[ko] = { query: used, slug, candidates: picked };
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
  console.log(`  ✓ ${ko} — ${picked.length}건 (${picked[0]?.license})${used !== q ? ' [2차 검색어]' : ''}`);
  found++;
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
console.log(`\n후보 확보 ${found} / 없음 ${missing} / 전체 ${entries.length}`);
