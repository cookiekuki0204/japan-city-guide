/**
 * 올해 개화·단풍 관측값을 기상청(気象庁)에서 받아 온다.
 *
 * 사이트가 들고 있는 시기는 평년값이다. 실제 개화는 그해 기온에 따라 1~2주
 * 움직이므로, 평년값만 적어 둔 페이지는 정작 가기 직전에 쓸모가 없다.
 * 기상청은 관측한 날짜와 평년차를 매일 올린다. 그걸 가져와 "올해는 평년보다
 * 나흘 빨랐다"를 덧붙인다.
 *
 * 받아 오는 것은 '관측값'(이미 일어난 일)이지 '예보'가 아니다. 예보는
 * 기상업무법상 허가가 필요한 업무이고, 우리는 그 일을 하지 않는다.
 * 화면 문구도 "예보"가 아니라 "관측"과 "평년"으로만 적는다.
 *
 * 출처 표기는 공공데이터 이용규약(제1.0판)의 의무다. 가공했다는 사실도
 * 함께 밝혀야 해서, 화면에 "기상청 자료를 가공"이라고 적는다.
 *
 *   node scripts/fetch-bloom-status.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/data/bloom-status.json');

const BASE = 'https://www.data.jma.go.jp/sakura/data';
const SOURCES = {
  sakuraKaika: `${BASE}/sakura_kaika.html`,
  sakuraMankai: `${BASE}/sakura_mankai.html`,
  koyo: `${BASE}/phn_014.html`,
};

/** 사이트의 도시 ↔ 기상청 관측 지점 */
const STATIONS = {
  tokyo: '東京',
  osaka: '大阪',
  kyoto: '京都',
  nagoya: '名古屋',
  fukuoka: '福岡',
  sapporo: '札幌',
};

const UA = 'japan-city-guide/1.0 (static travel guide; JMA phenology, public data licence)';

async function get(url) {
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
}

const strip = (s) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|\u00a0/g, ' ')
    .replace(/&amp;/g, '&')
    .trim();

/**
 * 표를 행 단위로.
 *
 * 첫 칸이 th 인 표가 섞여 있어 td/th 를 함께 본다. 단풍 쪽은 태그가 대문자라
 * (`<TR class=mtx`) 대소문자를 가리면 한 행도 못 읽는다.
 */
function rows(html) {
  return [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gis)].map(([, r]) =>
    [...r.matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gis)].map(([, c]) => strip(c))
  );
}

/**
 * "3月24日" / "5月 1日" → "03-24"
 *
 * 언어에 매이지 않는 모양으로 저장한다. 처음엔 "3월 24일" 로 적었다가
 * 영어판에 한국어 날짜가 그대로 나왔다. 화면에 쓸 글자는 보여 줄 때 만든다.
 */
function toMonthDay(jp) {
  const m = jp?.match(/(\d{1,2})月\s*(\d{1,2})日/);
  return m ? `${String(m[1]).padStart(2, '0')}-${String(m[2]).padStart(2, '0')}` : null;
}

/** "+6" / "-3" / "0" → 숫자. 빈 칸은 null */
function toDiff(text) {
  if (!text) return null;
  const m = text.match(/^([+-]?\d+)$/);
  return m ? Number(m[1]) : null;
}

/**
 * 벚꽃 표: 지점명 | 관측일 | 평년차 | 평년일 | 작년차 | 작년일 | 종류
 * 아직 안 핀 지점은 관측일·평년차가 비어 있다.
 */
function parseSakura(html) {
  const out = {};
  const byStation = new Map();
  for (const cells of rows(html)) {
    if (cells.length >= 6) byStation.set(cells[0], cells);
  }
  for (const [city, station] of Object.entries(STATIONS)) {
    const c = byStation.get(station);
    if (!c) continue;
    out[city] = {
      station,
      observed: toMonthDay(c[1]),
      diff: toDiff(c[2]),
      normal: toMonthDay(c[3]),
      lastYear: toMonthDay(c[5]),
    };
  }
  return out;
}

/**
 * 단풍 표: 지점명 | 작년 관측일·평년차·전년차 | 올해 관측일·평년차·전년차 | 대체종목
 * 제목에 두 해가 적혀 있다 — "かえでの紅葉日 (2025年-2026年)"
 */
function parseKoyo(html) {
  const years = [...html.matchAll(/(\d{4})年/g)].map((m) => Number(m[1]));
  const title = html.match(/\((\d{4})年[-–](\d{4})年\)/);
  const latestYear = title ? Number(title[2]) : Math.max(...years);

  const out = {};
  const byStation = new Map();
  for (const cells of rows(html)) {
    if (cells.length >= 7) byStation.set(cells[0], cells);
  }
  for (const [city, station] of Object.entries(STATIONS)) {
    const c = byStation.get(station);
    if (!c) continue;
    out[city] = {
      station,
      year: latestYear,
      observed: toMonthDay(c[4]),
      diff: toDiff(c[5]),
      // 평년일은 이 표에 없다. 평년차로부터 거슬러 셈하지 않는다 — 추정이 된다
      lastYear: toMonthDay(c[1]),
      species: c[7] || null,
    };
  }
  return out;
}

const [kaika, mankai, koyo] = await Promise.all([
  get(SOURCES.sakuraKaika),
  get(SOURCES.sakuraMankai),
  get(SOURCES.koyo),
]);

const data = {
  fetchedAt: new Date().toISOString().slice(0, 10),
  source: {
    name: '기상청(気象庁) 생물계절관측',
    licence: '공공데이터 이용규약(제1.0판)',
    urls: SOURCES,
  },
  sakuraKaika: parseSakura(kaika),
  sakuraMankai: parseSakura(mankai),
  koyo: parseKoyo(koyo),
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');

const count = (o) => Object.values(o).filter((x) => x.observed).length;
console.log(`기상청 관측값 저장 — ${OUT.replace(ROOT + '/', '')}`);
console.log(`  벚꽃 개화  관측된 도시 ${count(data.sakuraKaika)} / ${Object.keys(STATIONS).length}`);
console.log(`  벚꽃 만개  관측된 도시 ${count(data.sakuraMankai)} / ${Object.keys(STATIONS).length}`);
console.log(`  단풍(${data.koyo.tokyo?.year})  관측된 도시 ${count(data.koyo)} / ${Object.keys(STATIONS).length}`);
