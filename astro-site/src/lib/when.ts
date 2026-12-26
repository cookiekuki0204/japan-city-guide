/**
 * 날짜로 찾기 — 여행 기간을 넣으면 그때 볼 수 있는 곳을 고른다.
 *
 * 사이트의 다른 페이지는 "교토 단풍은 언제?"에 답한다. 여기는 그 반대,
 * "11월 20~24일인데 어디로?"에 답한다. 휴가 날짜가 먼저 정해지고 목적지를
 * 고르는 게 실제 순서라서, 이쪽이 더 자주 필요한 질문이다.
 *
 * 다루는 자료가 둘이고 성격이 다르다.
 *
 *   명소 — bloom { start, peak, end } 를 들고 있다. "3월 18일" 꼴로 깔끔하다.
 *   행사 — dateLabel 이 사람이 읽는 문장이다. "9월 셋째 주 토·일",
 *          "7월 하순", "6월 30일–7월 2일" 이 한 밭에 섞여 있다.
 *
 * 행사 쪽은 전부 기계적으로 읽히지 않는다. 읽어낸 정확도를 함께 돌려주고,
 * 화면에서 "대략"인지 "확실"인지 밝힌다. 못 읽은 것을 읽은 척하면
 * 날짜를 믿고 비행기를 끊는 사람에게 거짓말이 된다.
 */

/** 하루를 UTC 자정으로 다룬다 — 시차로 날짜가 하루 밀리는 일을 막는다 */
export type Day = number;

export function day(year: number, month: number, date: number): Day {
  return Date.UTC(year, month - 1, date);
}

export const DAY_MS = 86_400_000;

export function toISO(d: Day): string {
  return new Date(d).toISOString().slice(0, 10);
}

export function fromISO(iso: string): Day {
  const [y, m, dd] = iso.split('-').map(Number);
  return day(y, m, dd);
}

/** 그 달의 마지막 날 */
function lastDayOf(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/* ────────────────────────── 날짜 문장 읽기 ────────────────────────── */

/**
 * "3월 18일" → { month: 3, date: 18 }
 *
 * 개화 시기가 "4월 중순" 처럼 순으로만 적힌 곳도 있다(조폐국 벚꽃 통로는
 * 겹벚꽃이라 실제로 늦게 핀다). 그런 경우 그 열흘의 한가운데로 잡는다.
 */
export function parseKoreanDate(text: string): { month: number; date: number } | null {
  const exact = text.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  if (exact) {
    const month = Number(exact[1]);
    const date = Number(exact[2]);
    if (month >= 1 && month <= 12 && date >= 1 && date <= 31) return { month, date };
    return null;
  }

  const monthOnly = text.match(/(\d{1,2})\s*월/);
  if (!monthOnly) return null;
  const month = Number(monthOnly[1]);
  if (month < 1 || month > 12) return null;
  const rest = text.replace(monthOnly[0], ' ');
  if (/초순|초|상순/.test(rest)) return { month, date: 5 };
  if (/중순/.test(rest)) return { month, date: 15 };
  if (/하순|말/.test(rest)) return { month, date: 25 };
  return null;
}

/**
 * 읽어낸 정확도.
 *
 *   exact   — 날짜가 그대로 적혀 있다. "7월 25일", "7월 24–25일"
 *   weekday — 몇째 주 무슨 요일. 그해 달력으로 실제 날짜가 나온다.
 *   approx  — 초·중순·하순. 열흘 폭으로만 안다.
 *   unknown — 못 읽었다. 그 달 전체로 둔다.
 */
export type Precision = 'exact' | 'weekday' | 'approx' | 'unknown';

export interface Window {
  from: Day;
  to: Day;
  precision: Precision;
}

/** 초·상순 / 중순 / 하순·말 이 가리키는 날짜 폭 */
function tenDayRange(text: string, year: number, month: number): [number, number] | null {
  if (/초순|초(?!대)|상순/.test(text)) return [1, 10];
  if (/중순/.test(text)) return [11, 20];
  if (/하순|말(?!일)/.test(text)) return [21, lastDayOf(year, month)];
  return null;
}

const WEEKDAY_KO: Record<string, number> = { 일: 0, 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6 };

const ORDINAL_KO: Record<string, number> = {
  첫: 1, 첫째: 1, 둘째: 2, 두번째: 2, 셋째: 3, 세번째: 3, 넷째: 4, 네번째: 4, 다섯째: 5,
};

/**
 * "9월 셋째 주 토·일", "7월 마지막 토요일", "7월 중순 일요일" 을 그해 날짜로 바꾼다.
 *
 * 요일이 여럿이면("토·일") 행사가 이틀에 걸친다는 뜻이라 처음부터 끝까지 묶는다.
 */
function parseWeekdayRule(label: string, year: number, month: number): Window | null {
  /* 숫자 바로 뒤의 '일'은 날짜지 요일이 아니다.
     "11월 중순 ~ 12월 25일" 의 '25일' 을 일요일로 읽어, 열흘 넘는 행사를
     11월 14일 하루로 줄여 버린 적이 있다. 앞 글자가 숫자면 요일이 아니다. */
  const weekdays = [...label.matchAll(/(?<![0-9])([월화수목금토일])(?:요일)?/g)]
    .map((m) => m[1])
    // "월"은 "7월"의 월과 겹친다. 월요일로 읽으려면 "월요일"이라고 적혀 있어야 한다
    .filter((w) => w !== '월' || /월요일/.test(label))
    .map((w) => WEEKDAY_KO[w]);
  const unique = [...new Set(weekdays)];
  if (!unique.length) return null;

  const last = lastDayOf(year, month);

  /** 그 달에서 해당 요일인 날들 */
  const datesOf = (wd: number) => {
    const out: number[] = [];
    for (let d = 1; d <= last; d++) if (new Date(day(year, month, d)).getUTCDay() === wd) out.push(d);
    return out;
  };

  let picked: number[] = [];

  const isLast = /마지막|말/.test(label);
  const ordMatch =
    label.match(/(\d)\s*번째/) ??
    label.match(/(첫째|첫|둘째|두번째|셋째|세번째|넷째|네번째|다섯째)/);
  const tenDay = tenDayRange(label, year, month);

  if (isLast) {
    picked = unique.map((wd) => datesOf(wd).at(-1)!).filter(Boolean);
  } else if (ordMatch) {
    const n = /^\d$/.test(ordMatch[1]) ? Number(ordMatch[1]) : ORDINAL_KO[ordMatch[1]];
    if (!n) return null;
    picked = unique.map((wd) => datesOf(wd)[n - 1]).filter(Boolean);
  } else if (tenDay) {
    // "7월 중순 일요일" — 그 열흘 안에 드는 해당 요일
    picked = unique.flatMap((wd) => datesOf(wd).filter((d) => d >= tenDay[0] && d <= tenDay[1]));
  } else {
    return null;
  }

  if (!picked.length) return null;
  return {
    from: day(year, month, Math.min(...picked)),
    to: day(year, month, Math.max(...picked)),
    precision: 'weekday',
  };
}

/**
 * 범위의 한쪽 끝을 읽는다. 월이 안 적혀 있으면 앞에서 읽은 월을 이어 쓴다
 * ("7월 24–25일" 의 "25일" 은 7월이다).
 */
function parseEndpoint(
  text: string,
  year: number,
  carryMonth: number | null
): { month: number; from: number; to: number; precision: Precision } | null {
  const monthMatch = text.match(/(\d{1,2})\s*월/);
  const month = monthMatch ? Number(monthMatch[1]) : carryMonth;
  if (!month || month < 1 || month > 12) return null;

  // 달 표기를 떼어 낸 나머지에서만 날짜를 찾는다 — "7월" 의 7을 날짜로 읽지 않도록
  const rest = monthMatch ? text.replace(monthMatch[0], ' ') : text;

  /* "4일간", "10일째" 의 숫자는 기간이지 날짜가 아니다.
     "7월 토요우케산일 전후 4일간" 을 7월 4일로 단정한 적이 있다. */
  const explicit = rest.match(/(\d{1,2})\s*일(?!간|째|차|정도)/);
  // "7월 24–25일" 의 왼쪽 "24" 처럼 '일' 없이 숫자만 남는 경우
  const bare = explicit ? null : rest.match(/^\s*(\d{1,2})\s*$/);
  const dayNum = Number(explicit?.[1] ?? bare?.[1] ?? NaN);

  if (dayNum >= 1 && dayNum <= lastDayOf(year, month)) {
    // "8월 15일 전후" 는 그날이라고 못 박을 수 없다
    if (/전후|경|무렵|즈음/.test(rest)) {
      return {
        month,
        from: Math.max(1, dayNum - 2),
        to: Math.min(lastDayOf(year, month), dayNum + 2),
        precision: 'approx',
      };
    }
    return { month, from: dayNum, to: dayNum, precision: 'exact' };
  }

  const ten = tenDayRange(rest, year, month);
  if (ten) return { month, from: ten[0], to: ten[1], precision: 'approx' };

  /* 달 하나만 적혀 있었으면("8월") 그 달 전체로 보는 게 맞다.
     하지만 읽지 못한 말이 남아 있으면 그건 '모른다'이지 '한 달 내내'가 아니다. */
  const leftover = rest.replace(/[\s,·、。]/g, '');
  return {
    month,
    from: 1,
    to: lastDayOf(year, month),
    precision: leftover ? 'unknown' : 'approx',
  };
}

/**
 * 행사 일정 문장을 그해의 기간으로 바꾼다.
 *
 * 못 읽으면 그 달 전체를 'unknown' 으로 돌려준다. 빈손으로 돌려주면
 * 그 행사가 목록에서 아예 사라져 버리는데, 8월에 가는 사람에게
 * "8월 어딘가"라도 알려 주는 편이 낫다.
 */
export function parseEventWindow(
  label: string,
  fallbackMonth: number,
  year: number,
  fixedDate?: string
): Window {
  // 'MM-DD' 가 따로 붙어 있으면 그게 가장 확실하다
  if (fixedDate) {
    const [m, d] = fixedDate.split('-').map(Number);
    return { from: day(year, m, d), to: day(year, m, d), precision: 'exact' };
  }

  const text = label.replace(/\([^)]*\)/g, ' ').trim(); // 괄호 안 부연은 떼어 낸다

  // 요일 규칙이 먼저다 — "7월 마지막 토요일" 의 "7월"만 읽고 끝내면 안 된다
  const monthForWeekday = Number(text.match(/(\d{1,2})\s*월/)?.[1] ?? fallbackMonth);
  const byWeekday = parseWeekdayRule(text, year, monthForWeekday);
  if (byWeekday) return byWeekday;

  // 범위 기호로 가른다
  const parts = text.split(/\s*[–—~〜]\s*|\s+-\s+|(?<=일)\s*-\s*/).map((s) => s.trim()).filter(Boolean);

  if (parts.length >= 2) {
    const left = parseEndpoint(parts[0], year, null);
    if (left) {
      const crossesYear = /이듬해|다음해|익년/.test(parts[1]);
      const right = parseEndpoint(parts[1], year, left.month);
      if (right) {
        // "11월 중순 ~ 2월 중순" 처럼 달이 거꾸로 가면 해를 넘긴 것이다
        const wraps = crossesYear || right.month < left.month;
        const endYear = wraps ? year + 1 : year;
        return {
          from: day(year, left.month, left.from),
          to: day(endYear, right.month, right.to),
          precision: left.precision === 'exact' && right.precision === 'exact' ? 'exact' : 'approx',
        };
      }
    }
  }

  // 단일 지점 — "7월 25일", "7월 하순", "8월"
  const single = parseEndpoint(text, year, fallbackMonth);
  if (single) {
    return {
      from: day(year, single.month, single.from),
      to: day(year, single.month, single.to),
      precision: single.precision,
    };
  }

  const m = fallbackMonth;
  return { from: day(year, m, 1), to: day(year, m, lastDayOf(year, m)), precision: 'unknown' };
}

/* ────────────────────────── 절정도 ────────────────────────── */

export interface Bloom {
  start: string;
  peak: string;
  end: string;
}

export interface BloomWindow {
  start: Day;
  peak: Day;
  end: Day;
}

/**
 * 개화 시기를 그해 날짜로. 단풍은 11월에 시작해 12월에 끝나므로
 * 끝이 시작보다 앞서면 해를 넘긴 것으로 본다.
 */
export function bloomWindow(bloom: Bloom, year: number): BloomWindow | null {
  const s = parseKoreanDate(bloom.start);
  const p = parseKoreanDate(bloom.peak);
  const e = parseKoreanDate(bloom.end);
  if (!s || !p || !e) return null;

  const start = day(year, s.month, s.date);
  let peak = day(year, p.month, p.date);
  let end = day(year, e.month, e.date);
  if (peak < start) peak = day(year + 1, p.month, p.date);
  if (end < peak) end = day(year + 1, e.month, e.date);
  return { start, peak, end };
}

/**
 * 그날의 절정도 0~1.
 *
 * 절정에 1, 개화와 낙화에 0.4로 두고 사이를 선형으로 잇는다. 양 끝을 0으로
 * 떨어뜨리지 않는 건, 지는 벚꽃을 보러 가는 사람이 따로 있기 때문이다.
 */
export function bloomQuality(d: Day, w: BloomWindow): number {
  if (d < w.start || d > w.end) return 0;
  const EDGE = 0.4;
  if (d <= w.peak) {
    const span = w.peak - w.start;
    return span <= 0 ? 1 : EDGE + (1 - EDGE) * ((d - w.start) / span);
  }
  const span = w.end - w.peak;
  return span <= 0 ? 1 : 1 - (1 - EDGE) * ((d - w.peak) / span);
}

export interface Trip {
  from: Day;
  to: Day;
}

/** 여행 기간 중 가장 좋은 날과 그때의 절정도 */
export function bestDayFor(trip: Trip, w: BloomWindow): { score: number; day: Day } | null {
  let best = { score: 0, day: trip.from };
  for (let d = trip.from; d <= trip.to; d += DAY_MS) {
    const q = bloomQuality(d, w);
    if (q > best.score) best = { score: q, day: d };
  }
  return best.score > 0 ? best : null;
}

/** 두 기간이 겹치는 날 수 */
export function overlapDays(trip: Trip, w: { from: Day; to: Day }): number {
  const from = Math.max(trip.from, w.from);
  const to = Math.min(trip.to, w.to);
  return to < from ? 0 : Math.round((to - from) / DAY_MS) + 1;
}

/**
 * 행사가 여행과 겹칠 '가능성'.
 *
 * 정확한 날짜를 읽어 낸 행사는 겹치면 겹치는 것이지만, "8월 어딘가"로만
 * 아는 행사는 그 달에 간다고 해서 만난다는 보장이 없다. 정확도를 점수에
 * 반영해 확실한 쪽이 먼저 오게 한다.
 */
export const PRECISION_WEIGHT: Record<Precision, number> = {
  exact: 1,
  weekday: 0.95,
  approx: 0.6,
  unknown: 0.35,
};
