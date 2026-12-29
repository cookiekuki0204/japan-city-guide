import { DEFAULT_LOCALE, useTranslations } from './i18n';
import type { Locale } from './i18n';

/**
 * 몇 년에 한 번 크게 열리는 마쓰리의 안내 문구를 그해에 맞게 만든다.
 *
 * 기존에는 "2026년은 대제 해당"처럼 연도를 문장에 적어 두어서,
 * 해가 바뀌는 순간 사실과 달라졌다. 주기만 데이터로 두고 문구는 여기서 계산한다.
 */

export interface Cycle {
  kind: 'even' | 'odd' | 'everyN';
  n?: number;
  base?: number;
  majorLabel: string;
  minorLabel?: string;
  majorNote?: string;
}

/**
 * 한국어 조사는 앞 글자의 받침에 따라 달라진다.
 * 라벨이 "대제(本祭)"처럼 괄호나 한자로 끝날 수 있어, 마지막 한글 음절을 찾아 판단한다.
 */
function hasFinalConsonant(word: string): boolean {
  for (let i = word.length - 1; i >= 0; i--) {
    const code = word.charCodeAt(i);
    if (code >= 0xac00 && code <= 0xd7a3) return (code - 0xac00) % 28 !== 0;
  }
  return false; // 한글이 없으면 받침 없는 쪽으로 읽는다
}

const josa = (word: string, withFinal: string, withoutFinal: string) =>
  `${word}${hasFinalConsonant(word) ? withFinal : withoutFinal}`;

export function isMajorYear(cycle: Cycle, year: number): boolean {
  if (cycle.kind === 'even') return year % 2 === 0;
  if (cycle.kind === 'odd') return year % 2 === 1;
  const n = cycle.n ?? 1;
  const base = cycle.base ?? year;
  return n > 0 && (((year - base) % n) + n) % n === 0;
}

/** 큰 행사가 열리는 다음 해 */
export function nextMajorYear(cycle: Cycle, from: number): number {
  for (let y = from; y < from + 12; y++) if (isMajorYear(cycle, y)) return y;
  return from;
}

/** 행사 라벨은 콘텐츠에서 번역돼 넘어온다 — 없으면 원문을 쓴다 */
export interface CycleLabels {
  majorLabel?: string;
  minorLabel?: string;
  majorNote?: string;
}

/** 카드에 띄울 한 줄 — 올해가 큰 행사 해인지 아닌지를 분명히 알려준다 */
export function cycleNote(
  cycle: Cycle,
  year: number,
  locale: Locale = DEFAULT_LOCALE,
  labels: CycleLabels = {}
): string {
  const t = useTranslations(locale);
  const major = labels.majorLabel ?? cycle.majorLabel;
  const minor = labels.minorLabel ?? cycle.minorLabel;
  const note = labels.majorNote ?? cycle.majorNote;
  const ko = locale === DEFAULT_LOCALE;

  if (isMajorYear(cycle, year)) {
    /* 한국어만 조사가 라벨의 받침을 따라 바뀌므로 문장을 여기서 짓는다.
       영어·일본어는 그런 변화가 없어 사전의 틀에 끼우면 끝난다 */
    if (ko) {
      const base = `${year}년은 ${josa(major, '이', '가')} 열리는 해입니다`;
      return note ? `${base} — ${note}` : `${base}.`;
    }
    return note
      ? t('cycle.majorWithNote', { year, label: major, note })
      : t('cycle.major', { year, label: major });
  }

  const next = nextMajorYear(cycle, year + 1);
  if (ko) {
    const head = minor
      ? `올해는 규모가 작은 ${minor}로 진행됩니다. `
      : '올해는 규모가 축소되어 진행됩니다. ';
    return `${head}다음 ${josa(major, '은', '는')} ${next}년입니다.`;
  }
  const head = minor ? t('cycle.minor', { label: minor }) : t('cycle.minorPlain');
  return `${head} ${t('cycle.next', { label: major, year: next })}`;
}

/** 'MM-DD' 고정 행사의 그해 요일 */
export function fixedDateNote(fixedDate: string, year: number, locale: Locale = DEFAULT_LOCALE): string {
  const [m, d] = fixedDate.split('-').map(Number);
  const date = new Date(year, m - 1, d);
  const weekend = [0, 6].includes(date.getDay());

  /* 요일 이름도 날짜 표기도 언어마다 다르다. Intl 에 맡기면 세 언어 모두 맞다 */
  const tag = { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP' }[locale] ?? 'ko-KR';
  const when = new Intl.DateTimeFormat(tag, { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
  const dow = new Intl.DateTimeFormat(tag, { weekday: 'long' }).format(date);

  const t = useTranslations(locale);
  return t(weekend ? 'cycle.weekend' : 'cycle.weekday', { date: when, dow });
}
