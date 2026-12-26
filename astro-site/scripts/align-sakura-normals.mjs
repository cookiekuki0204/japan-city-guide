/**
 * 벚꽃 가이드의 타임라인을 기상청(気象庁) 평년값에 맞춘다.
 *
 * 원래 사이트가 들고 있던 개화·만개 시기는 6개 도시 모두 기상청 평년값보다
 * 일렀다 — 개화 평균 나흘, 만개 평균 닷새. 어느 한 도시만 틀린 게 아니라
 * 전부 같은 방향이었으니 근거가 약한 쪽이 사이트였다. 기상청 쪽으로 맞춘다.
 *
 * 명소별 개화 시기는 도시 타임라인에서 며칠 어긋나 있는지(offset)가 곧
 * 그 명소의 성격이다. 리쿠기엔은 시내보다 하루 이르고, 오이시 공원은
 * 열여드레 늦다. 그 간격은 그대로 두고 기준점만 옮긴다.
 *
 * 평년값은 10년마다 갱신되므로 다시 돌릴 수 있게 남겨 둔다. 그때의
 * 타임라인을 기준으로 offset 을 다시 재니 몇 번을 돌려도 결과가 같다.
 *
 *   node scripts/align-sakura-normals.mjs [--dry]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDES = join(ROOT, 'src/content/season-guides');
const STATUS = join(ROOT, 'src/data/bloom-status.json');

const DRY = process.argv.includes('--dry');

/* 평년값에는 연도가 없다. 윤년이 아닌 해로 날짜 계산을 한다 */
const YEAR = 2027;
const DAY = 86400000;

const parseKo = (s) => {
  const m = /(\d{1,2})월\s*(\d{1,2})일/.exec(s);
  return m ? Date.UTC(YEAR, +m[1] - 1, +m[2]) : null;
};
const parseMd = (s) => {
  const m = /^(\d{2})-(\d{2})$/.exec(s ?? '');
  return m ? Date.UTC(YEAR, +m[1] - 1, +m[2]) : null;
};
const toKo = (t) => {
  const d = new Date(t);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`;
};

/** 근거를 밝히는 자리라, 영어·일본어 화면에 한국어로 남으면 잡음이 된다 */
const NOTE = {
  ko:
    '기상청(気象庁) 평년값(1991~2020)을 기준으로 한 시기입니다. ' +
    '명소별 날짜는 그 기준에서 앞뒤로 조정한 값이고, ' +
    '벚꽃은 그해 기온에 따라 1주 안팎으로 앞뒤로 움직입니다.',
  en:
    'Dates follow the Japan Meteorological Agency long-term averages (1991–2020). ' +
    'Each spot is offset from that baseline, and a warm or cold year shifts the ' +
    'blossoms by about a week either way.',
  ja:
    '気象庁の平年値（1991〜2020年）を基準とした時期です。' +
    '名所ごとの日付はその基準から前後させた値で、桜はその年の気温によって' +
    '1週間ほど前後します。',
};

const status = JSON.parse(readFileSync(STATUS, 'utf8'));
let changed = 0;

for (const [city, kaika] of Object.entries(status.sakuraKaika)) {
  const mankai = status.sakuraMankai[city];
  const newStart = parseMd(kaika?.normal);
  const newPeak = parseMd(mankai?.normal);
  if (newStart === null || newPeak === null) {
    console.log(`⚠️  ${city}: 기상청 평년값이 없어 건너뜀`);
    continue;
  }

  const path = join(GUIDES, `${city}-sakura.json`);
  const guide = JSON.parse(readFileSync(path, 'utf8'));
  const old = (guide.timeline ?? []).map((t) => parseKo(t.date));
  if (old.length !== 3 || old.some((t) => t === null)) {
    console.log(`⚠️  ${city}: 타임라인을 읽지 못해 건너뜀`);
    continue;
  }

  /* '벚꽃 엔딩'은 기상청이 관측하지 않는다. 만개에서 며칠 뒤였는지를 지킨다 */
  const newEnd = newPeak + (old[2] - old[1]);
  const next = [newStart, newPeak, newEnd];
  const shift = next.map((t, i) => Math.round((t - old[i]) / DAY));

  guide.timeline.forEach((t, i) => (t.date = toKo(next[i])));
  guide.timelineNote = NOTE.ko;
  if (shift.some((d) => d !== 0)) guide.updated = new Date().toISOString().slice(0, 10);
  guide.i18n ??= {};
  for (const lang of ['en', 'ja']) {
    guide.i18n[lang] = { ...guide.i18n[lang], timelineNote: NOTE[lang] };
  }

  let spots = 0;
  for (const spot of guide.spots ?? []) {
    if (!spot.bloom) continue;
    const cur = [spot.bloom.start, spot.bloom.peak, spot.bloom.end].map(parseKo);
    /* 조폐국 통리누케처럼 '4월 중순' 식으로 적힌 겹벚꽃은 소메이요시노
       기준이 아니라 품종이 늦은 것이다. 손대지 않는다 */
    if (cur.some((t) => t === null)) continue;
    spot.bloom.start = toKo(cur[0] + shift[0] * DAY);
    spot.bloom.peak = toKo(cur[1] + shift[1] * DAY);
    spot.bloom.end = toKo(cur[2] + shift[2] * DAY);
    spots += 1;
  }

  const line = `${city.padEnd(8)} ${guide.timeline
    .map((t) => t.date)
    .join(' / ')}   (${shift.map((d) => (d > 0 ? `+${d}` : d)).join(',')}일, 명소 ${spots}곳)`;
  console.log(line);

  if (!DRY) writeFileSync(path, `${JSON.stringify(guide, null, 2)}\n`);
  changed += 1;
}

console.log(DRY ? `\n(--dry) ${changed}곳이 바뀔 예정` : `\n${changed}곳 갱신 완료`);
