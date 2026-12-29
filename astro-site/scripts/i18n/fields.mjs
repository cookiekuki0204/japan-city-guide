/**
 * 번역이 들어갈 자리를 찾아 주는 공통부.
 *
 * 콘텐츠는 한국어가 원본이고 번역은 각 항목 안의 `i18n` 에 얹는다(content-i18n.ts).
 * 명소 이름·설명 같은 윗단은 이미 번역돼 있는데, 그 아래 매달린
 * 주변 볼거리·카페·맛집·관람 포인트는 통째로 비어 있었다. 영어 화면에서
 * 그 부분만 한국어로 남아 사람이 쓴 글처럼 보이지 않게 만든다.
 */
export const LANGS = ['en', 'ja'];

const SPOT = ['name', 'area', 'tagline', 'description', 'tips', 'vibe', 'crowd', 'station'];
const EVENT = ['name', 'dateLabel', 'summary', 'highlights', 'tips', 'crowd', 'whatToWear', 'budget', 'scale'];
const PLACE = ['name', 'description'];

const hasKo = (v) => typeof v === 'string' && /[가-힣]/.test(v);

/** 한국어가 들어 있고 번역이 비어 있는 자리만 걸러 낸다 */
function* gaps(obj, fields, base) {
  for (const f of fields) {
    const v = obj?.[f];
    if (v === undefined || v === null) continue;
    const arr = Array.isArray(v);
    if (arr ? !v.some(hasKo) : !hasKo(v)) continue;
    const missing = LANGS.filter((l) => {
      const t = obj.i18n?.[l]?.[f];
      return t === undefined || t === null ||
        (Array.isArray(t) ? t.length === 0 : String(t).trim() === '');
    });
    if (missing.length) yield { path: `${base}.${f}`, ko: v, langs: missing };
  }
}

/** 가이드 한 파일에서 번역이 빠진 자리를 모두 모은다 */
export function* guideGaps(g) {
  yield* gaps(g, ['title'], '');

  /* forEach 안에서는 yield 를 쓸 수 없다 — 제너레이터가 아니라서 */
  const spots = g.spots ?? [];
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    const b = `spots.${i}`;
    yield* gaps(s, SPOT, b);
    for (const [key, list] of [['attractions', s.attractions], ['cafes', s.cafes], ['restaurants', s.restaurants]]) {
      const items = list ?? [];
      for (let j = 0; j < items.length; j++) yield* gaps(items[j], PLACE, `${b}.${key}.${j}`);
    }
  }

  const events = g.events ?? [];
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const b = `events.${i}`;
    yield* gaps(e, EVENT, b);
    for (const [key, list] of [['bestSpots', e.bestSpots], ['food', e.food]]) {
      const items = list ?? [];
      for (let j = 0; j < items.length; j++) yield* gaps(items[j], PLACE, `${b}.${key}.${j}`);
    }
  }
}

export function* simpleGaps(obj, fields) {
  yield* gaps(obj, fields, '');
}

/** "spots.0.attractions.1.name" 을 따라가 그 항목과 필드 이름을 돌려준다 */
export function resolve(root, path) {
  const parts = path.replace(/^\./, '').split('.');
  const field = parts.pop();
  let node = root;
  for (const p of parts) node = node[/^\d+$/.test(p) ? Number(p) : p];
  return { node, field };
}
