/**
 * 콘텐츠의 날짜는 한국어로 적혀 있다 — "3월 24일", "4월 중순".
 * 원문이 한국어니까 그게 맞지만, 영어 화면에 "3월 24일" 이 그대로 나오면
 * 읽을 수가 없다. 화면에 낼 때 그 언어의 날짜로 바꿔 준다.
 *
 * 연도는 쓰지 않는다. 이 날짜들은 평년값이라 특정 해의 날짜가 아니다.
 * 윤년 2월 29일이 끼면 계산이 어긋나므로 평년으로 고정해 둔다.
 */
import { DEFAULT_LOCALE } from './i18n';
import type { Locale } from './i18n';

/** 윤년이 아닌 아무 해 — 월·일만 꺼내 쓰므로 어느 해든 상관없다 */
const YEAR = 2027;

type Part = 'early' | 'mid' | 'late';

/* '초'와 '상순'은 같은 뜻이고, '말'과 '하순'도 영어·일본어에서는 한 말이 된다 */
const PARTS: Array<[RegExp, Part]> = [
  [/(초순|상순|초)/, 'early'],
  [/중순/, 'mid'],
  [/(하순|말)/, 'late'],
];

const MONTH_FMT = new Map<string, Intl.DateTimeFormat>();
function monthName(month: number, locale: Locale): string {
  let fmt = MONTH_FMT.get(locale);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' });
    MONTH_FMT.set(locale, fmt);
  }
  return fmt.format(Date.UTC(YEAR, month - 1, 1));
}

const DATE_FMT = new Map<string, Intl.DateTimeFormat>();
function fullDate(month: number, day: number, locale: Locale): string {
  let fmt = DATE_FMT.get(locale);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' });
    DATE_FMT.set(locale, fmt);
  }
  return fmt.format(Date.UTC(YEAR, month - 1, day));
}

function partOf(month: number, part: Part, locale: Locale): string {
  /* 일본어는 '3月中旬' 처럼 숫자에 붙이고, 영어는 'mid-March' 처럼
     달 이름 앞에 붙는다. 조각을 이어 붙이는 순서가 언어마다 다르다 */
  if (locale === 'ja') {
    return `${month}月${{ early: '上旬', mid: '中旬', late: '下旬' }[part]}`;
  }
  const name = monthName(month, locale);
  return { early: `early ${name}`, mid: `mid-${name}`, late: `late ${name}` }[part];
}

/**
 * "3월 24일" / "4월 중순" 을 그 언어의 날짜로. 한국어는 원문 그대로 둔다.
 * 읽어 내지 못하는 글자는 손대지 않고 돌려준다 — 괜히 뭉개는 것보다 낫다.
 */
export function seasonDate(text: string, locale: Locale = DEFAULT_LOCALE): string {
  if (locale === DEFAULT_LOCALE || !text) return text;

  const month = /(\d{1,2})\s*월/.exec(text);
  if (!month) return text;
  const m = Number(month[1]);
  if (m < 1 || m > 12) return text;

  const rest = text.replace(month[0], ' ');

  const day = /(\d{1,2})\s*일/.exec(rest);
  if (day) {
    const d = Number(day[1]);
    if (d >= 1 && d <= 31) return fullDate(m, d, locale);
  }

  for (const [re, part] of PARTS) {
    if (re.test(rest)) return partOf(m, part, locale);
  }

  /* 달만 적혀 있을 때 */
  if (!/[가-힣0-9]/.test(rest.replace(/[\s,·]/g, ''))) return monthName(m, locale);

  return text;
}
