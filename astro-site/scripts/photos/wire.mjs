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

/**
 * 콘텐츠 안에서 한국어 이름으로 항목을 찾는다.
 *
 * 같은 이름이 여러 파일에 있다 — 오사카성 공원은 벚꽃과 단풍 가이드 양쪽에
 * 나온다. 이름 하나에 한 자리만 기억하면 나중 파일이 앞의 것을 덮어써서,
 * 단풍 사진이 벚꽃 페이지에 들어가는 일이 생긴다. 이름마다 모든 자리를 둔다.
 */
const index = new Map();
for (const file of readdirSync(GUIDES).filter((f) => f.endsWith('.json'))) {
  const data = JSON.parse(readFileSync(join(GUIDES, file), 'utf8'));
  for (const item of [...(data.spots ?? []), ...(data.events ?? [])]) {
    if (!index.has(item.name)) index.set(item.name, []);
    index.get(item.name).push({ file, data, item });
  }
}

const changed = new Map();
let wired = 0;
const problems = [];

for (const [ko, choice] of Object.entries(picks)) {
  const entry = manifest[ko];
  const places = index.get(ko);
  if (!entry) { problems.push(`${ko} — 후보 없음`); continue; }
  if (!places) { problems.push(`${ko} — 콘텐츠에서 이름을 찾지 못함`); continue; }

  /* 이름이 겹치면 사진의 슬러그가 가리키는 가이드에만 넣는다.
     `osakajo_koyo` 는 단풍 가이드의 것이지 벚꽃 가이드의 것이 아니다. */
  const season = entry.slug.match(/_(koyo|sakura|matsuri|winter|hanabi)$/)?.[1];
  const matched =
    places.length === 1
      ? places
      : places.filter((x) => (season ? x.file.includes(season) : false));
  if (matched.length !== 1) {
    problems.push(
      `${ko} — 같은 이름이 ${places.length}곳에 있어 어디에 넣을지 정할 수 없음 (${places.map((x) => x.file).join(', ')})`
    );
    continue;
  }
  const found = matched[0];

  const candidate = entry.candidates[choice - 1];
  if (!candidate) { problems.push(`${ko} — ${choice}번 후보가 없음`); continue; }

  // 파일 이름은 장소 슬러그로 — 후보 번호는 콘텐츠에 남기지 않는다
  const ext = extname(candidate.file) || '.jpg';
  const target = `${entry.slug}${ext}`;
  copyFileSync(candidate.file, join(ASSETS, target));

  const { data, item } = found;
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
