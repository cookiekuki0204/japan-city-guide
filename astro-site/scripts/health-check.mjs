/**
 * 사이트 정기 점검.
 *
 * 계절 가이드는 시간이 지나면 조용히 낡는다. 연도가 박힌 문구, 끊긴 링크,
 * 사라진 이미지처럼 눈에 안 띄는 것들을 찾아 리포트로 만든다.
 *
 *   node scripts/health-check.mjs            점검만
 *   node scripts/health-check.mjs --live     배포된 사이트까지 확인
 *
 * 문제가 있으면 종료 코드 1, 리포트는 stdout(마크다운), 요약은 stderr.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CONTENT = path.join(ROOT, 'src/content');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://japan-city-guide.com';
const CHECK_LIVE = process.argv.includes('--live');

const findings = [];
const add = (level, area, message, detail) =>
  findings.push({ level, area, message, detail });

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const full = path.join(dir, e.name);
        return e.isDirectory() ? walk(full) : [full];
      })
    : [];

const now = new Date();
const guideYear = now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear();

/* ── 1. 콘텐츠에 박힌 연도 ───────────────────────────────── */
{
  const stale = [];
  for (const f of walk(CONTENT).filter((f) => f.endsWith('.json'))) {
    const text = fs.readFileSync(f, 'utf8');
    for (const m of text.matchAll(/"[^"]*?((?:19|20)\d{2})년[^"]*"/g)) {
      const year = Number(m[1]);
      // 역사 서술(1733년 기원 등)은 과거라 문제없다. 올해 전후만 본다.
      if (year >= guideYear - 1 && year <= guideYear + 5) {
        stale.push(`\`${path.relative(ROOT, f)}\` — ${m[0].slice(0, 90)}`);
      }
    }
  }
  if (stale.length) {
    add('warn', '콘텐츠', `특정 연도를 단정하는 문구 ${stale.length}건`, stale.slice(0, 10));
  }
}

/* ── 1b. 소스 코드에 박힌 연도 ─────────────────────────────
   i18n 사전에 "2026 일본 여행 가이드"처럼 연도를 적어 두면, 계산된 연도와
   겹쳐 "2027 2026 ..." 같은 제목이 나온다. 실제로 한 번 겪은 문제라 함께 본다. */
{
  const SRC = path.join(ROOT, 'src');
  const stale = [];
  for (const f of walk(SRC).filter((f) => /\.(ts|astro)$/.test(f))) {
    if (f.includes('holidays.ts')) continue; // 춘분·추분 표는 연도가 있어야 한다
    const rel = path.relative(ROOT, f);
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const trimmed = line.trim();
      // 주석에 적힌 연도는 설명이므로 넘어간다
      if (trimmed.startsWith('*') || trimmed.startsWith('//') || trimmed.startsWith('/*')) continue;
      // 화면에 나가는 문자열 안의 연도만 본다
      const m = line.match(/['"`][^'"`]*((?:19|20)\d{2})[^'"`]*['"`]/);
      if (!m) continue;
      const year = Number(m[1]);
      if (year >= guideYear - 1 && year <= guideYear + 5) {
        stale.push(`\`${rel}\` — ${line.trim().slice(0, 80)}`);
      }
    }
  }
  if (stale.length) {
    add('error', '소스', `연도가 적힌 문구 ${stale.length}건 (계산값과 겹칠 수 있음)`, stale.slice(0, 8));
  }
}

/* ── 2. 콘텐츠 갱신 시점 ─────────────────────────────────── */
{
  const old = [];
  for (const f of walk(path.join(CONTENT, 'season-guides'))) {
    const d = read(f);
    if (!d.updated) continue;
    const months = (now - new Date(d.updated)) / 86400000 / 30.4;
    if (months >= 12) old.push(`\`${path.basename(f)}\` — ${d.updated} (약 ${Math.floor(months)}개월 전)`);
  }
  if (old.length) add('warn', '콘텐츠', `1년 이상 갱신되지 않은 가이드 ${old.length}건`, old);
}

/* ── 3. 참조된 이미지가 실제로 있는지 ────────────────────── */
{
  const missing = [];
  const check = (p, where) => {
    if (!p || /^https?:/i.test(p)) return;
    if (!fs.existsSync(path.join(ROOT, 'src/assets', p))) missing.push(`${where} → \`${p}\``);
  };
  for (const f of walk(CONTENT).filter((f) => f.endsWith('.json'))) {
    const d = read(f);
    const name = path.basename(f);
    for (const s of d.spots ?? []) {
      check(s.image, `${name} / ${s.name}`);
      for (const a of s.attractions ?? []) check(a.image, `${name} / ${s.name} / ${a.name}`);
    }
    check(d.heroImage, `${name} / hero`);
    for (const g of [...(d.gallery ?? []), ...(d.cards ?? [])]) check(g, name);
  }
  if (missing.length) add('error', '이미지', `존재하지 않는 이미지 참조 ${missing.length}건`, missing.slice(0, 10));
}

/* ── 3b. 번역 진행률 ──────────────────────────────────────
   영어·일본어 페이지에서 본문이 한국어로 떨어지는 비율을 본다.
   폴백이 걸려 있어 화면은 깨지지 않지만, 섞여 보이는 정도를 알아야 한다. */
{
  /* 항목에 이름만 번역돼 있어도 '번역됨'으로 세면, 화면은 한국어투성이인데
     진행률은 100%로 나온다. 실제로 화면에 나오는 필드를 하나씩 센다. */
  const SPOT_FIELDS = ['name', 'area', 'tagline', 'description', 'tips', 'station'];
  const EVENT_FIELDS = [
    'name', 'dateLabel', 'summary', 'highlights', 'tips',
    'venueName', 'venueAccess', 'crowd', 'whatToWear', 'budget', 'scale', 'note',
  ];

  const filled = (v) => {
    if (v === undefined || v === null) return false;
    if (typeof v === 'string') return v.trim().length > 0;
    if (Array.isArray(v)) return v.length > 0;
    return true;
  };

  const rows = [];
  let doneAll = 0;
  let totalAll = 0;

  for (const f of walk(path.join(CONTENT, 'season-guides')).sort()) {
    const d = read(f);
    const groups = [
      { items: d.spots ?? [], fields: SPOT_FIELDS },
      { items: d.events ?? [], fields: EVENT_FIELDS },
    ];

    for (const locale of ['en', 'ja']) {
      let done = 0;
      let total = 0;
      for (const { items, fields } of groups) {
        for (const item of items) {
          // 한국어 원문에 없는 필드는 번역할 것도 없으므로 세지 않는다
          const wanted = fields.filter((k) => filled(item[k]));
          total += wanted.length;
          done += wanted.filter((k) => filled(item.i18n?.[locale]?.[k])).length;
        }
      }
      if (!total) continue;
      doneAll += done;
      totalAll += total;
      if (done < total) {
        rows.push(`\`${path.basename(f, '.json')}\` ${locale} — ${done}/${total} 필드`);
      }
    }
  }

  if (totalAll) {
    const pct = Math.round((doneAll / totalAll) * 100);
    if (pct < 100) {
      add('info', '번역', `콘텐츠 번역 ${pct}% (${doneAll}/${totalAll} 필드)`, rows.slice(0, 10));
    }
  }
}

/* ── 3c. 번역문에 섞인 다른 문자 ──────────────────────────
   일본어 번역에 한글이나 키릴 문자가 남아 있으면 번역이 덜 된 것이거나
   오타다. 눈으로는 잘 지나치게 되니 기계가 본다.
   (영문 약어·숫자는 일본어 안에서도 정상이므로 라틴 문자는 보지 않는다) */
{
  const CYRILLIC = /[\u0400-\u04FF]/;
  const HANGUL = /[\uAC00-\uD7AF\u1100-\u11FF]/;
  const dirty = [];

  const scan = (value, where) => {
    if (typeof value === 'string') {
      if (HANGUL.test(value)) dirty.push(`${where} — 한글 남음: ${value.slice(0, 40)}`);
      else if (CYRILLIC.test(value)) dirty.push(`${where} — 키릴 문자: ${value.slice(0, 40)}`);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => scan(v, `${where}[${i}]`));
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) scan(v, `${where}.${k}`);
    }
  };

  for (const f of walk(path.join(CONTENT, 'season-guides')).sort()) {
    const d = read(f);
    const base = path.basename(f, '.json');
    const visit = (node, id) => {
      if (node.i18n?.ja) scan(node.i18n.ja, `\`${base}\`${id}`);
      for (const s of node.spots ?? []) visit(s, `/${s.id}`);
      for (const e of node.events ?? []) visit(e, `/${e.id}`);
    };
    visit(d, '');
  }
  if (dirty.length) {
    add('warn', '번역', `일본어 번역에 다른 문자 ${dirty.length}건`, dirty.slice(0, 10));
  }
}

/* ── 3d. 한 사진이 여러 자리에 ────────────────────────────
   같은 이름의 장소가 벚꽃과 단풍 가이드 양쪽에 있어, 사진을 넣는 쪽이
   뒤엣것으로 덮어쓴 적이 있다(단풍 사진이 벚꽃 페이지에 들어갔다).
   한 사진이 두 군데 이상 쓰이면 대개 그런 사고다. */
{
  const used = new Map();
  for (const f of walk(path.join(CONTENT, 'season-guides')).sort()) {
    const d = read(f);
    const base = path.basename(f, '.json');
    for (const item of [...(d.spots ?? []), ...(d.events ?? [])]) {
      if (!item.image) continue;
      if (!used.has(item.image)) used.set(item.image, []);
      used.get(item.image).push(`${base}/${item.name}`);
    }
  }
  const shared = [...used.entries()].filter(([, where]) => where.length > 1);
  if (shared.length) {
    add(
      'warn',
      '이미지',
      `한 사진이 여러 자리에 쓰임 ${shared.length}건`,
      shared.slice(0, 10).map(([img, where]) => `\`${img}\` — ${where.join(', ')}`)
    );
  }
}

/* ── 4. 외부 핫링크 ──────────────────────────────────────── */
{
  const hot = [];
  for (const f of walk(CONTENT).filter((f) => f.endsWith('.json'))) {
    for (const m of fs.readFileSync(f, 'utf8').matchAll(/"(https?:\/\/images\.unsplash[^"]+)"/g)) {
      hot.push(`\`${path.basename(f)}\``);
      break;
    }
  }
  if (hot.length) add('info', '이미지', `외부 핫링크가 남은 파일 ${hot.length}건 (출처가 내리면 깨짐)`, [...new Set(hot)]);
}

/* ── 5. 광고 슬롯 ────────────────────────────────────────── */
{
  const ads = fs.readFileSync(path.join(ROOT, 'src/lib/ads.ts'), 'utf8');
  const empty = [...ads.matchAll(/^\s*(\w+):\s*''/gm)].map((m) => m[1]);
  if (empty.length) add('info', '광고', `슬롯 ID가 비어 광고가 나가지 않는 위치 ${empty.length}곳`, empty);

  /* ads.txt 가 없으면 AdSense 관리 화면에 '수익 손실 위험' 경고가 뜬다.
     화면은 멀쩡해 보이므로 눈으로는 알 수 없다 — 그래서 여기서 본다 */
  const pub = /ADSENSE_CLIENT\s*=\s*'ca-(pub-\d+)'/.exec(ads)?.[1];
  const adsTxtPath = path.join(ROOT, 'public/ads.txt');
  if (!fs.existsSync(adsTxtPath)) {
    add('error', '광고', 'public/ads.txt 가 없습니다',
      ['AdSense 가 "수익 손실 위험"으로 경고하고 일부 구매자가 입찰하지 않습니다.']);
  } else if (pub && !fs.readFileSync(adsTxtPath, 'utf8').includes(pub)) {
    add('error', '광고', `ads.txt 에 퍼블리셔 ID(${pub})가 없습니다`,
      ['ads.ts 의 ADSENSE_CLIENT 와 ads.txt 가 어긋났습니다.']);
  }
}

/* ── 5b. 영어·일본어 화면에 남은 한국어 ───────────────────── */
{
  /* 번역은 두 군데가 맞아야 화면에 뜬다 — 콘텐츠에 번역이 있어야 하고,
     컴포넌트가 그걸 읽어야 한다. 한쪽만 되어 있으면 빌드도 타입 검사도
     통과하는데 영어 화면에만 한국어가 남는다. 그래서 지어 놓은 결과물을 본다. */
  const dist = path.join(ROOT, 'dist');
  if (!fs.existsSync(dist)) {
    add('info', '번역', 'dist 가 없어 번역 누수를 보지 못했습니다', ['npm run build 뒤에 다시 돌려 주세요.']);
  } else {
    const leaks = [];
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (e.name === 'index.html') {
          const html = fs
            .readFileSync(full, 'utf8')
            .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
            .replace(/<[^>]+>/g, ' ');
          /* 언어 메뉴의 '한국어'는 일부러 한국어로 둔다 */
          const found = (html.match(/[가-힣]+/g) ?? []).filter((w) => w !== '한국어');
          if (found.length) leaks.push(`${path.relative(dist, full).replace(/\/index\.html$/, '')} — ${found.length}건`);
        }
      }
    };
    for (const lang of ['en', 'ja']) {
      const d = path.join(dist, lang);
      if (fs.existsSync(d)) walk(d);
    }
    if (leaks.length) {
      add('error', '번역', `영어·일본어 화면에 한국어가 남은 페이지 ${leaks.length}곳`, leaks.slice(0, 10));
    }
  }
}

/* ── 5c. 끝에 슬래시가 빠진 내부 링크 ────────────────────── */
{
  /* 이 사이트는 /en/sakura/index.html 꼴로 지어지고, GitHub Pages 는
     /en/sakura 를 301 로 /en/sakura/ 에 돌려보낸다. 슬래시 없이 링크하면
     사이트 안의 모든 이동이 리디렉션을 거치고, hreflang 이 자기 canonical 과
     어긋나 세 언어판이 서로 묶이지 않는다. 화면은 멀쩡해 눈으로는 모른다. */
  const dist = path.join(ROOT, 'dist');
  const sitemap = path.join(dist, 'sitemap-0.xml');
  if (!fs.existsSync(dist)) {
    add('info', '링크', 'dist 가 없어 링크를 보지 못했습니다', ['npm run build 뒤에 다시 돌려 주세요.']);
  } else {
    const bad = new Map();
    const links = new Set();
    const walk = (dir) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (e.name.endsWith('.html')) {
          for (const m of fs.readFileSync(full, 'utf8').matchAll(/href="(\/[^"#?]*)"/g)) {
            const u = m[1];
            if (/\.[a-z0-9]{2,4}$/.test(u)) continue;   // 파일은 제외
            links.add(u);
            if (u !== '/' && !u.endsWith('/')) bad.set(u, (bad.get(u) ?? 0) + 1);
          }
        }
      }
    };
    walk(dist);
    if (bad.size) {
      const total = [...bad.values()].reduce((a, b) => a + b, 0);
      add('error', '링크', `끝에 슬래시가 빠진 내부 링크 ${total}건 (${bad.size}종류)`,
        [...bad.keys()].slice(0, 8));
    }
    /* 사이트맵에 없는 주소로 링크하면 크롤러가 지도에 없는 길로 샌다 */
    if (fs.existsSync(sitemap)) {
      const locs = new Set(
        [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>https:\/\/japan-city-guide\.com([^<]*)<\/loc>/g)]
          .map((m) => m[1]),
      );
      const stray = [...links].filter((u) => !locs.has(u));
      if (stray.length) add('warn', '링크', `사이트맵에 없는 주소로 링크 ${stray.length}건`, stray.slice(0, 8));
    }
  }
}

/* ── 6. 춘분·추분 표가 몇 년 남았는지 ────────────────────── */
{
  const src = fs.readFileSync(path.join(ROOT, 'src/lib/holidays.ts'), 'utf8');
  const years = [...src.matchAll(/^\s*(20\d{2}):\s*\{\s*vernal/gm)].map((m) => Number(m[1]));
  const last = Math.max(...years, 0);
  if (last - guideYear <= 1) {
    add('error', '공휴일', `춘분·추분 표가 ${last}년까지뿐입니다 (기준 ${guideYear}년)`,
      ['관보 공고를 확인해 holidays.ts 의 EQUINOX 에 연도를 추가해야 합니다.']);
  } else if (last - guideYear <= 3) {
    add('warn', '공휴일', `춘분·추분 표가 ${last}년까지 — ${last - guideYear}년 남음`);
  }
}

/* ── 6b. 기상청 관측값이 멎지 않았는지 ────────────────────
   정적 사이트라 데이터를 받아 커밋해야 화면이 바뀐다. 철인데 며칠째
   그대로면 받아 오는 쪽이 멎은 것이다 — 화면은 멀쩡해 보이므로
   들여다보지 않으면 모른다. */
{
  const file = path.join(ROOT, 'src/data/bloom-status.json');
  if (!fs.existsSync(file)) {
    add('error', '개화 관측', '기상청 관측값 파일이 없습니다',
      ['node scripts/fetch-bloom-status.mjs 를 돌려 주세요.']);
  } else {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const month = new Date().getMonth() + 1;
    const season = (month >= 2 && month <= 5) ? '벚꽃'
      : (month >= 9 && month <= 12) ? '단풍' : null;
    const ageDays = Math.round((Date.now() - new Date(data.fetchedAt).getTime()) / 86400000);

    if (season && ageDays > 3) {
      add('error', '개화 관측', `${season} 철인데 관측값이 ${ageDays}일째 그대로입니다 (${data.fetchedAt})`,
        ['.github/workflows/bloom-status.yml 의 최근 실행이 실패했는지 확인하세요.',
         '기상청 쪽 표 구조가 바뀌면 수집기가 조용히 빈손으로 돌아올 수 있습니다.']);
    } else if (!season && ageDays > 120) {
      add('info', '개화 관측', `관측값이 ${ageDays}일 지났습니다 — 지금은 철이 아니라 정상입니다`);
    }

    const got = Object.values(data.koyo ?? {}).filter((x) => x.observed).length;
    if (month === 12 && got === 0) {
      add('warn', '개화 관측', '12월인데 단풍 관측값이 한 건도 없습니다',
        ['수집기가 표를 못 읽고 있을 수 있습니다.']);
    }
  }
}

/* ── 7. 빌드 결과 점검 ───────────────────────────────────── */
if (fs.existsSync(DIST)) {
  const pages = walk(DIST).filter((f) => f.endsWith('.html'));
  const exists = new Set();
  for (const p of pages) {
    const u = '/' + path.relative(DIST, p).replace(/index\.html$/, '').replace(/\\/g, '/');
    exists.add(u.replace(/\/$/, '') || '/');
    exists.add('/' + path.relative(DIST, p).replace(/\.html$/, '').replace(/\\/g, '/'));
  }
  const broken = new Map();
  for (const p of pages) {
    const html = fs.readFileSync(p, 'utf8');
    for (const m of html.matchAll(/href="(\/[^"#?]*)"/g)) {
      const href = m[1];
      if (/\.(webp|jpe?g|png|css|js|xml|txt|ico|svg)$/i.test(href) || href.startsWith('/_')) continue;
      const norm = href.replace(/\/$/, '') || '/';
      if (!exists.has(norm) && !fs.existsSync(path.join(DIST, href))) {
        broken.set(href, (broken.get(href) ?? 0) + 1);
      }
    }
  }
  if (broken.size) {
    add('error', '링크', `빌드 결과에 깨진 내부 링크 ${broken.size}종`,
      [...broken].map(([h, n]) => `\`${h}\` — ${n}곳에서 참조`));
  }

  // 리디렉트 경유 페이지가 실제 페이지를 가리키는지
  const badRedirects = [];
  for (const f of fs.readdirSync(DIST)) {
    if (!f.endsWith('.html') || f === 'index.html' || f === '404.html') continue;
    const full = path.join(DIST, f);
    if (!fs.statSync(full).isFile()) continue;
    const m = fs.readFileSync(full, 'utf8').match(/content="0; url=([^"]+)"/);
    if (!m) continue;
    if (!fs.existsSync(path.join(DIST, m[1], 'index.html'))) badRedirects.push(`\`/${f}\` → \`${m[1]}\``);
  }
  if (badRedirects.length) {
    add('error', '리디렉트', `없는 페이지로 보내는 리디렉트 ${badRedirects.length}건`, badRedirects);
  }

  // 공휴일 페이지가 기준 연도와 맞는지
  const hp = path.join(DIST, 'holidays/index.html');
  if (fs.existsSync(hp)) {
    const title = fs.readFileSync(hp, 'utf8').match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
    if (!title.includes(String(guideYear))) {
      add('error', '공휴일', `공휴일 페이지가 ${guideYear}년 기준이 아닙니다`, [`현재 제목: ${title}`]);
    }
  }
} else {
  add('info', '빌드', 'dist 가 없어 빌드 관련 점검은 건너뛰었습니다');
}

/* ── 8. 배포된 사이트 ────────────────────────────────────── */
if (CHECK_LIVE) {
  const urls = ['/', '/tokyo', '/tokyo/sakura', '/tokyo/matsuri', '/kyoto/koyo',
    '/sapporo/winter', '/holidays', '/neighborhoods/nakameguro', '/sitemap-index.xml'];
  const bad = [];
  for (const u of urls) {
    try {
      const res = await fetch(SITE + u, { redirect: 'follow' });
      if (!res.ok) bad.push(`\`${u}\` → HTTP ${res.status}`);
    } catch (e) {
      bad.push(`\`${u}\` → 요청 실패 (${e.message})`);
    }
  }
  if (bad.length) add('error', '라이브', `접속되지 않는 주소 ${bad.length}건`, bad);
}

/* ── 리포트 ──────────────────────────────────────────────── */
const ICON = { error: '🔴', warn: '🟡', info: '🔵' };
const RANK = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => RANK[a.level] - RANK[b.level]);

const errors = findings.filter((f) => f.level === 'error').length;
const warns = findings.filter((f) => f.level === 'warn').length;

const lines = [];
lines.push(`점검 시각: ${now.toISOString().slice(0, 16).replace('T', ' ')} UTC · 기준 연도 **${guideYear}년**`);
lines.push('');
if (!findings.length) {
  lines.push('문제가 발견되지 않았습니다.');
} else {
  lines.push(`확인 필요 **${errors}건**, 살펴볼 것 **${warns}건**, 참고 **${findings.length - errors - warns}건**`);
  lines.push('');
  for (const f of findings) {
    lines.push(`### ${ICON[f.level]} [${f.area}] ${f.message}`);
    if (f.detail?.length) {
      for (const d of f.detail) lines.push(`- ${d}`);
      lines.push('');
    }
  }
}
console.log(lines.join('\n'));
console.error(`errors=${errors} warns=${warns} total=${findings.length}`);
process.exit(errors > 0 || warns > 0 ? 1 : 0);
