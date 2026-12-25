/**
 * 위키미디어 공용(Wikimedia Commons)에서 장소 사진을 찾아 받아온다.
 *
 * 공용에 올라온 사진은 촬영자가 재사용을 허락한 것만 모여 있다. 다만 전부
 * 허락한 것은 아니어서 — 로고나 인용 같은 비자유 파일도 섞여 있다 —
 * 라이선스를 확인하고 상업적 이용이 가능한 것만 쓴다.
 *
 * 받은 사진은 반드시 눈으로 확인해야 한다. 검색어가 맞아도 엉뚱한 장소가
 * 걸리는 일이 있다(기시와다성을 찾았더니 오사카성이 나온 적이 있다).
 * 그래서 이 스크립트는 콘텐츠를 건드리지 않고 후보만 받아 둔다.
 */
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const API = 'https://commons.wikimedia.org/w/api.php';

/* 위키미디어는 빠른 연속 요청을 거절한다(429). 한 건씩 간격을 두고 보내고,
   거절당하면 서버가 알려준 만큼 기다렸다가 다시 시도한다. */
const GAP_MS = 900;
let lastCall = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** 공용 API 예절: 어떤 도구인지 밝힌다 (개인정보는 담지 않는다) */
const UA = 'japan-city-guide-photo-collector/1.0 (static travel guide; Wikimedia Commons reuse)';

async function politeFetch(url, tries = 4) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    const wait = lastCall + GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();

    const res = await fetch(url, { headers: { 'user-agent': UA } });
    if (res.status !== 429) return res;

    // Retry-After 가 있으면 그 말을 따르고, 없으면 점점 더 기다린다
    const after = Number(res.headers.get('retry-after'));
    const backoff = Number.isFinite(after) && after > 0 ? after * 1000 : 2000 * attempt ** 2;
    if (attempt === tries) return res;
    await sleep(backoff);
  }
}

/** 출처만 밝히면 상업적 이용까지 허용되는 라이선스 */
const OK_LICENSE = /^(cc0|cc[ -]by([ -]sa)?([ -][\d.]+)?|public domain|pd-.*)$/i;

/** 사진이 아닌 파일 — 지도·도표·로고는 가이드에 쓸 수 없다 */
const NOT_A_PHOTO = /\.(svg|ogv|webm|pdf|tif|tiff)$/i;
const BAD_TITLE = /(map|地図|logo|ロゴ|diagram|chart|icon|stamp|切手|poster|ポスター|sign|看板)/i;

/* 재해 기록 사진이 섞여 들어온다. 「球磨川 八代」로 찾았더니 2020년 호우
   피해 항공사진이 올라왔다. 축제 안내에 재해 사진을 쓰면 안 된다. */
const DISASTER = /(大雨|豪雨|洪水|浸水|氾濫|被災|災害|地震|津波|台風|土砂|flood|earthquake|tsunami|typhoon|damage|disaster|landslide)/i;

function stripTags(s = '') {
  return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

async function api(params) {
  const url = new URL(API);
  for (const [k, v] of Object.entries({ format: 'json', ...params })) {
    url.searchParams.set(k, String(v));
  }
  const res = await politeFetch(url);
  if (!res.ok) throw new Error(`Commons API ${res.status}`);

  /* 위키미디어는 검색이 바쁠 때 HTTP 200 에 에러 본문을 담아 보낸다.
     이것을 "결과 없음"으로 세면, 사진이 있는 장소를 없다고 적게 된다.
     실제로 그 일이 있었다 — 반드시 오류로 다뤄 다시 시도한다. */
  const data = await res.json();
  if (data?.error) {
    throw new Error(`Commons API: ${data.error.code ?? 'unknown'}`);
  }
  return data;
}

/**
 * 검색어로 후보 사진들을 찾는다.
 * 라이선스·해상도·파일종류를 걸러 쓸 수 있는 것만 돌려준다.
 */
export async function search(query, limit = 8, retries = 3) {
  let data;
  for (let attempt = 1; ; attempt++) {
    try {
      data = await searchOnce(query, limit);
      break;
    } catch (err) {
      // 바빠서 거절한 것이면 잠시 뒤 다시 — 사진이 없는 것과는 다르다
      const busy = /too-busy|ratelimited|readonly|maxlag/i.test(err.message);
      if (!busy || attempt > retries) throw err;
      await sleep(3000 * attempt);
    }
  }
  return filterCandidates(data);
}

async function searchOnce(query, limit) {
  return api({
    action: 'query',
    generator: 'search',
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: 6,
    gsrlimit: limit,
    prop: 'imageinfo',
    iiprop: 'url|size|extmetadata',
    iiurlwidth: 1600,
  });
}

function filterCandidates(data) {
  const pages = Object.values(data?.query?.pages ?? {});
  const out = [];

  for (const page of pages) {
    const ii = page.imageinfo?.[0];
    if (!ii) continue;
    const em = ii.extmetadata ?? {};
    const license = stripTags(em.LicenseShortName?.value ?? '');
    const title = page.title.replace(/^File:/, '');

    if (NOT_A_PHOTO.test(title) || BAD_TITLE.test(title)) continue;
    // 제목과 설명 양쪽을 본다 — 제목만으로는 재해 사진을 놓친다
    const blurb = stripTags(em.ImageDescription?.value ?? '');
    if (DISASTER.test(title) || DISASTER.test(blurb)) continue;
    if (!OK_LICENSE.test(license.replace(/\s+/g, ' ').trim())) continue;
    // 가로 1200px 미만은 히어로 이미지로 쓰기에 작다
    if ((ii.width ?? 0) < 1200) continue;

    out.push({
      title,
      license,
      photographer: stripTags(em.Artist?.value ?? '') || 'Unknown',
      description: stripTags(em.ImageDescription?.value ?? '').slice(0, 160),
      width: ii.width,
      height: ii.height,
      // 원본은 10MB가 넘기도 한다. 썸네일 1600px 로 받으면 충분하다.
      download: ii.thumburl ?? ii.url,
      page: `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      searchRank: out.length,
    });
  }
  return out;
}

/** 후보 하나를 파일로 받는다. 이미 있으면 건너뛴다. */
export async function download(candidate, destDir, basename) {
  mkdirSync(destDir, { recursive: true });
  const ext = (candidate.title.match(/\.(jpe?g|png)$/i)?.[1] ?? 'jpg').toLowerCase();
  const file = join(destDir, `${basename}.${ext === 'jpeg' ? 'jpg' : ext}`);
  if (existsSync(file)) return file;

  const res = await politeFetch(candidate.download);
  if (!res.ok) throw new Error(`download ${res.status} ${candidate.download}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/** CC BY / CC BY-SA 는 출처 표기가 의무다. 그 문구를 만든다. */
export function creditOf(candidate) {
  return {
    photographer: candidate.photographer,
    source: 'Wikimedia Commons',
    license: candidate.license,
    sourceUrl: candidate.page,
  };
}
