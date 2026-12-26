/**
 * '날짜로 찾기'가 뒤질 목록을 빌드 때 만든다.
 *
 * 날짜 계산은 하지 않고 원문만 담는다. 계산은 브라우저에서 when.ts 가 한다.
 * 그래야 2027년이든 2029년이든 사용자가 고른 해로 그때그때 풀 수 있고,
 * 날짜를 읽는 규칙이 서버와 브라우저 두 군데로 갈라지지 않는다.
 */
import { getCollection } from 'astro:content';
import { resolveImage } from './images';
import { tr } from './content-i18n';
import { CITY_TEXT, DEFAULT_LOCALE, localePath } from './i18n';
import type { Locale } from './i18n';
import type { SeasonType } from './season';
import { getImage } from 'astro:assets';

export interface IndexedSpot {
  kind: 'spot';
  id: string;
  name: string;
  area: string;
  city: string;
  cityName: string;
  cityEmoji: string;
  season: Extract<SeasonType, 'sakura' | 'koyo'>;
  url: string;
  img?: string;
  /** "3월 18일" 꼴 원문 */
  bloom: { start: string; peak: string; end: string };
  /** 명소별 시기가 없어 도시 평균으로 채운 것 — 화면에서 밝혀야 한다 */
  cityAverage: boolean;
}

export interface IndexedEvent {
  kind: 'event';
  id: string;
  name: string;
  city: string;
  cityName: string;
  cityEmoji: string;
  season: Extract<SeasonType, 'matsuri' | 'winter'>;
  url: string;
  img?: string;
  category: string;
  /** 사람이 읽는 일정 문장 — 화면에 그대로 보여 준다 */
  dateLabel: string;
  month: number;
  fixedDate?: string;
}

export type IndexedItem = IndexedSpot | IndexedEvent;

/** 결과 목록용 작은 섬네일 */
async function thumb(path: string | undefined): Promise<string | undefined> {
  const meta = await resolveImage(path);
  if (!meta) return undefined;
  const out = await getImage({ src: meta, width: 220, height: 150, fit: 'cover', format: 'webp' });
  return out.src;
}

export async function buildWhenIndex(locale: Locale = DEFAULT_LOCALE): Promise<IndexedItem[]> {
  const guides = await getCollection('seasonGuides');
  const cityMeta = Object.fromEntries(
    (await getCollection('cities')).map((c) => [c.id, { name: CITY_TEXT[locale]?.[c.id] ?? c.data.name, emoji: c.data.emoji }])
  );
  const items: IndexedItem[] = [];

  for (const guide of guides) {
    const { cityId, type, timeline } = guide.data;
    const url = localePath(`/${cityId}/${type}`, locale);
    const city = cityMeta[cityId] ?? { name: cityId, emoji: '' };

    if (type === 'sakura' || type === 'koyo') {
      /* 명소에 개화 시기가 없으면 가이드 머리의 도시 평균(timeline)으로 떨어진다.
         오사카 벚꽃 12곳 중 8곳이 그렇다. 빼 버리면 날짜로 찾을 때 통째로
         사라지는데, "오사카 평균 기준"이라고 밝히고 보여 주는 편이 낫다. */
      const avg =
        timeline && timeline.length >= 3
          ? { start: timeline[0].date, peak: timeline[1].date, end: timeline[2].date }
          : null;

      for (const spot of guide.data.spots) {
        const bloom = spot.bloom ?? avg;
        if (!bloom) continue;
        items.push({
          kind: 'spot',
          id: spot.id,
          name: tr(spot, locale, 'name'),
          area: tr(spot, locale, 'area'),
          city: cityId,
          cityName: city.name,
          cityEmoji: city.emoji,
          season: type,
          url,
          img: await thumb(spot.image),
          bloom,
          cityAverage: !spot.bloom,
        });
      }
    } else {
      for (const event of guide.data.events) {
        items.push({
          kind: 'event',
          id: event.id,
          name: tr(event, locale, 'name'),
          city: cityId,
          cityName: city.name,
          cityEmoji: city.emoji,
          season: type,
          url,
          img: await thumb(event.image),
          category: event.category,
          dateLabel: tr(event, locale, 'dateLabel'),
          month: event.month,
          fixedDate: event.fixedDate,
        });
      }
    }
  }

  return items;
}

/** 화면에서 쓰는 도시 목록 (정렬 순서 포함) */
export async function cityList(locale: Locale) {
  const cities = (await getCollection('cities')).sort((a, b) => a.data.order - b.data.order);
  return cities.map((c) => ({
    id: c.id,
    name: CITY_TEXT[locale]?.[c.id] ?? c.data.name,
    emoji: c.data.emoji,
  }));
}
