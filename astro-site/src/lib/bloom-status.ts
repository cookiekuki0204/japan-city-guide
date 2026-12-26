/**
 * 기상청 관측값을 화면에 쓸 모양으로 바꾼다.
 *
 * 사이트가 적어 둔 시기는 평년값이라 그해에 맞는다는 보장이 없다. 실제 개화는
 * 기온에 따라 1~2주 움직인다. 기상청이 관측한 날짜와 평년차를 덧붙여
 * "올해는 평년보다 이틀 늦었다"를 알려 준다.
 *
 * 평년 날짜 자체는 화면에 쓰지 않고 '평년차'만 쓴다. 사이트의 타임라인이
 * 들고 있는 평년값과 기상청 평년값이 서로 달라서(최대 엿새), 두 날짜를
 * 나란히 보여 주면 어느 쪽을 믿어야 할지 알 수 없는 화면이 된다.
 *
 * 받아 오는 건 관측값이지 예보가 아니다. 문구에도 '예보'라는 말을 쓰지 않는다.
 */
import raw from '../data/bloom-status.json';
import type { Locale } from './i18n';
import { useTranslations } from './i18n';

interface Observation {
  station: string;
  observed: string | null;
  diff: number | null;
  normal?: string | null;
  lastYear?: string | null;
  year?: number;
  species?: string | null;
}

type Table = Record<string, Observation>;

const DATA = raw as unknown as {
  fetchedAt: string;
  source: { name: string; licence: string; urls: Record<string, string> };
  sakuraKaika: Table;
  sakuraMankai: Table;
  koyo: Table;
};

/** 관측이 '요즘 일'로 느껴지는 기간. 이보다 지나면 연도를 밝혀 적는다 */
const RECENT_DAYS = 75;

export interface BloomBadge {
  /** "11월 30일" */
  date: string;
  /** 평년보다 며칠. 양수면 늦음 */
  diff: number;
  /** 관측 연도 */
  year: number;
  /** 최근 관측이라 '올해'로 불러도 되는지 */
  recent: boolean;
  /** 삿포로 단풍은 やまもみじ 로 관측한다 — 밝혀 둔다 */
  species: string | null;
  sourceUrl: string;
}

/** "12-07" → Date */
function parseMonthDay(text: string, year: number): Date | null {
  const m = text.match(/^(\d{2})-(\d{2})$/);
  return m ? new Date(Date.UTC(year, Number(m[1]) - 1, Number(m[2]))) : null;
}

/** 날짜 글자는 보는 언어로 만든다 — ko "12월 7일", en "December 7", ja "12月7日" */
function showDate(monthDay: string, year: number, locale: Locale): string {
  const d = parseMonthDay(monthDay, year);
  if (!d) return monthDay;
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}

/**
 * 그 도시·그 시즌의 관측값. 아직 관측 전이면 null 이다
 * (12월에 보는 이듬해 벚꽃이 그렇다).
 */
export function bloomStatus(
  cityId: string,
  season: string,
  now: Date = new Date()
): BloomBadge | null {
  const table =
    season === 'sakura' ? DATA.sakuraKaika : season === 'koyo' ? DATA.koyo : null;
  if (!table) return null;

  const obs = table[cityId];
  if (!obs?.observed || obs.diff === null || obs.diff === undefined) return null;

  const year = obs.year ?? new Date(DATA.fetchedAt).getUTCFullYear();
  const when = parseMonthDay(obs.observed, year);
  if (!when) return null;

  const daysAgo = Math.round((now.getTime() - when.getTime()) / 86_400_000);
  // 앞으로 올 날짜는 관측값일 수 없다 — 표를 잘못 읽은 것이다
  if (daysAgo < 0) return null;

  return {
    date: obs.observed,
    diff: obs.diff,
    year,
    recent: daysAgo <= RECENT_DAYS,
    species: obs.species ?? null,
    sourceUrl:
      season === 'sakura' ? DATA.source.urls.sakuraKaika : DATA.source.urls.koyo,
  };
}

/**
 * 관측이 오갈 수 있는 철인지.
 *
 * 철이 아닐 때는 아무 말도 하지 않는다. 철인데 아직 관측이 없으면 그 사실
 * 자체가 소식이다 — 3월에 매일 들여다보는 사람에게 "아직"은 쓸모가 있다.
 */
export function inSeasonWindow(season: string, now: Date = new Date()): boolean {
  const m = now.getUTCMonth() + 1;
  if (season === 'sakura') return m >= 2 && m <= 5;
  if (season === 'koyo') return m >= 9 && m <= 12;
  return false;
}

/** 만개는 벚꽃에만 있다 */
export function sakuraFullBloom(cityId: string, now: Date = new Date()): BloomBadge | null {
  const obs = DATA.sakuraMankai[cityId];
  if (!obs?.observed || obs.diff === null) return null;
  const year = new Date(DATA.fetchedAt).getUTCFullYear();
  const when = parseMonthDay(obs.observed, year);
  if (!when) return null;
  const daysAgo = Math.round((now.getTime() - when.getTime()) / 86_400_000);
  if (daysAgo < 0) return null;
  return {
    date: obs.observed,
    diff: obs.diff,
    year,
    recent: daysAgo <= RECENT_DAYS,
    species: null,
    sourceUrl: DATA.source.urls.sakuraMankai,
  };
}

/** 화면에 쓸 한 줄 */
export function badgeText(badge: BloomBadge, season: string, locale: Locale): string {
  const t = useTranslations(locale);
  const event = t(
    season === 'sakura' ? 'status.bloomed'
    : season === 'sakuraFull' ? 'status.fullBloom'
    : 'status.turned'
  );
  const date = showDate(badge.date, badge.year, locale);

  /* 한 줄을 통째로 번역문에 맡긴다. "{날짜} {사건}" 처럼 조각을 이어 붙이면
     일본어가 "12月9日 に紅葉" 로 어색하게 벌어진다. 언어마다 어순이 다르다. */
  const line = badge.recent
    ? t('status.thisYear', { date, event })
    : t('status.inYear', { year: badge.year, date, event });

  const off =
    badge.diff === 0
      ? t('status.onTime')
      : t(badge.diff > 0 ? 'status.late' : 'status.early', { n: Math.abs(badge.diff) });

  return `${line} · ${off}`;
}

export const bloomSource = DATA.source;
export const bloomFetchedAt = DATA.fetchedAt;
