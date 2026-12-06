/**
 * 눈으로 확인한 사진을 콘텐츠에 넣는다.
 *
 * .photo-staging/picks.json 에 적힌 것만 옮긴다. 검수를 거치지 않은 사진은
 * 들어가지 않는다 — 검색어가 맞아도 다른 장소가 걸리는 일이 있기 때문이다.
 *
 * 출처(촬영자·라이선스·원본 주소)를 함께 적어 둔다. CC BY 계열은 표기가
 * 사용 조건이므로, 사진만 넣고 출처를 빠뜨리면 쓸 수 없는 사진이 된다.
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { readdirSync } from 'node:fs';

const STAGING = '.photo-staging';
const GUIDES = 'src/content/season-guides';
const ASSETS = 'src/assets/images';

const manifest = JSON.parse(readFileSync(`${STAGING}/manifest.json`, 'utf8'));
const picks = JSON.parse(readFileSync(`${STAGING}/picks.json`, 'utf8'));

/** 콘텐츠 안에서 한국어 이름으로 항목을 찾는다 */
const index = new Map();
for (const file of readdirSync(GUIDES).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(GUIDES, file), 'utf8'));
  for (const item of [...(data.spots ?? []), ...(data.events ?? [])]) {
    index.set(item.name, { file, data });
  }
}

const changed = new Map();
let wired = 0;
const problems = [];

for (const [ko, choice] of Object.entries(picks)) {
  const entry = manifest[ko];
  const found = index.get(ko);
  if (!entry) { problems.push(`${ko} — 후보 없음`); continue; }
  if (!found) { problems.push(`${ko} — 콘텐츠에서 이름을 찾지 못함`); continue; }

  const candidate = entry.candidates[choice - 1];
  if (!candidate) { problems.push(`${ko} — ${choice}번 후보가 없음`); continue; }

  // 파일 이름은 장소 슬러그로 — 후보 번호는 콘텐츠에 남기지 않는다
  const ext = extname(candidate.file) || '.jpg';
  const target = `${entry.slug}${ext}`;
  copyFileSync(candidate.file, join(ASSETS, target));

  const data = found.data;
  const item = [...(data.spots ?? []), ...(data.events ?? [])].find((i) => i.name === ko);
  item.image = `images/${target}`;
  item.credit = {
    photographer: candidate.credit.photographer,
    source: candidate.credit.source,
    license: candidate.credit.license,
    url: candidate.credit.sourceUrl,
  };
  changed.set(found.file, data);
  wired++;
}

for (const [file, data] of changed) {
  writeFileSync(join(GUIDES, file), JSON.stringify(data, null, 2) + '\n');
}

console.log(`사진 ${wired}건을 ${changed.size}개 파일에 넣었습니다.`);
if (problems.length) {
  console.log('\n처리하지 못한 것:');
  for (const p of problems) console.log('  -', p);
}
