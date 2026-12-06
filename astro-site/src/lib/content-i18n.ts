/**
 * 콘텐츠 번역을 꺼내는 도우미.
 *
 * 콘텐츠는 한국어가 원본이고, 번역은 각 항목 안의 `i18n` 에 언어별로 얹는다.
 * 번역이 없으면 원문으로 떨어지므로, 일부만 번역돼 있어도 화면이 비지 않는다.
 *
 *   { name: '우에노 공원', i18n: { en: { name: 'Ueno Park' } } }
 *   tr(spot, 'en', 'name') → 'Ueno Park'
 *   tr(spot, 'ja', 'name') → '우에노 공원'  (아직 번역 없음)
 */
import { DEFAULT_LOCALE } from './i18n';
import type { Locale } from './i18n';

type Translatable = { i18n?: Record<string, Record<string, unknown>> };

export function tr<T extends Translatable, K extends keyof T & string>(
  item: T,
  locale: Locale,
  field: K
): T[K] {
  if (locale === DEFAULT_LOCALE) return item[field];
  const v = item.i18n?.[locale]?.[field];
  if (v === undefined || v === null) return item[field];
  if (Array.isArray(v) && v.length === 0) return item[field];
  if (typeof v === 'string' && v.trim() === '') return item[field];
  return v as T[K];
}

/** 번역 진행률 — 점검 리포트에서 쓴다 */
export function translatedFields(item: Translatable, locale: Locale): number {
  return Object.keys(item.i18n?.[locale] ?? {}).length;
}
