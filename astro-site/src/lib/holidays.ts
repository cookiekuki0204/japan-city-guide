/**
 * 일본 공휴일(国民の祝日) 계산.
 *
 * 날짜를 손으로 적지 않고 법에 정해진 규칙에서 계산한다.
 *  1. 고정일 축일
 *  2. 해피먼데이 — 특정 주의 월요일로 옮겨진 축일
 *  3. 춘분·추분 — 천문 계산으로 정해져 매년 다르므로 표로 관리
 *  4. 대체공휴일(振替休日) — 축일이 일요일이면 다음 평일이 쉬는 날
 *  5. 국민의 휴일(国民の休日) — 축일 사이에 낀 평일 하루도 쉬는 날
 */

export interface Holiday {
  /** YYYY-MM-DD */
  date: string;
  name: string;
  nameJa: string;
  nameEn: string;
  /** 대체공휴일·국민의 휴일처럼 규칙으로 파생된 휴일 */
  derived?: 'substitute' | 'bridge';
}

/** 0 = 일요일. 주말 판정은 글자가 아니라 이 숫자로 한다 */
export function weekdayIndexOf(date: string): number {
  return new Date(`${date}T00:00:00`).getDay();
}

/* 요일 한 글자는 언어마다 다르다. 직접 들고 있으면 영어·일본어 표에
   '월 화 수'가 그대로 나온다. Intl 의 짧은 요일이 세 언어 모두 맞다 */
const WEEKDAY_FMT = new Map<string, Intl.DateTimeFormat>();

export function weekdayOf(date: string, locale = 'ko'): string {
  let fmt = WEEKDAY_FMT.get(locale);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
    WEEKDAY_FMT.set(locale, fmt);
  }
  return fmt.format(new Date(`${date}T00:00:00Z`));
}

const FIXED: Array<{ month: number; day: number; name: string; nameJa: string; nameEn: string }> = [
  { month: 1, day: 1, name: '설날', nameJa: '元日', nameEn: 'New Year’s Day' },
  { month: 2, day: 11, name: '건국기념의 날', nameJa: '建国記念の日', nameEn: 'National Foundation Day' },
  { month: 2, day: 23, name: '천황탄생일', nameJa: '天皇誕生日', nameEn: 'Emperor’s Birthday' },
  { month: 4, day: 29, name: '쇼와의 날', nameJa: '昭和の日', nameEn: 'Showa Day' },
  { month: 5, day: 3, name: '헌법기념일', nameJa: '憲法記念日', nameEn: 'Constitution Memorial Day' },
  { month: 5, day: 4, name: '녹색의 날', nameJa: 'みどりの日', nameEn: 'Greenery Day' },
  { month: 5, day: 5, name: '어린이날', nameJa: 'こどもの日', nameEn: 'Children’s Day' },
  { month: 8, day: 11, name: '산의 날', nameJa: '山の日', nameEn: 'Mountain Day' },
  { month: 11, day: 3, name: '문화의 날', nameJa: '文化の日', nameEn: 'Culture Day' },
  { month: 11, day: 23, name: '근로감사의 날', nameJa: '勤労感謝の日', nameEn: 'Labor Thanksgiving Day' },
];

const HAPPY_MONDAY: Array<{ month: number; nth: number; name: string; nameJa: string; nameEn: string }> = [
  { month: 1, nth: 2, name: '성인의 날', nameJa: '成人の日', nameEn: 'Coming of Age Day' },
  { month: 7, nth: 3, name: '바다의 날', nameJa: '海の日', nameEn: 'Marine Day' },
  { month: 9, nth: 3, name: '경로의 날', nameJa: '敬老の日', nameEn: 'Respect for the Aged Day' },
  { month: 10, nth: 2, name: '스포츠의 날', nameJa: 'スポーツの日', nameEn: 'Sports Day' },
];

/**
 * 춘분·추분은 천문 계산으로 정해지고 전년도 2월에 관보로 확정된다.
 * 계산으로 근사할 수는 있지만 공식 발표가 기준이므로 표로 둔다.
 */
const EQUINOX: Record<number, { vernal: number; autumnal: number }> = {
  2026: { vernal: 20, autumnal: 23 },
  2027: { vernal: 21, autumnal: 23 },
  2028: { vernal: 20, autumnal: 22 },
  2029: { vernal: 20, autumnal: 23 },
  2030: { vernal: 20, autumnal: 23 },
};

const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

function nthMondayOf(year: number, month: number, nth: number): number {
  const first = new Date(year, month - 1, 1);
  const offset = (8 - first.getDay()) % 7; // 첫 월요일까지 며칠
  return 1 + offset + (nth - 1) * 7;
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + days);
  return iso(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

const isSunday = (date: string) => new Date(`${date}T00:00:00`).getDay() === 0;

/** 해당 연도의 공휴일 전체를 날짜순으로 */
export function holidaysOf(year: number): Holiday[] {
  const equinox = EQUINOX[year];

  const base: Holiday[] = [
    ...FIXED.map((h) => ({ date: iso(year, h.month, h.day), name: h.name, nameJa: h.nameJa, nameEn: h.nameEn })),
    ...HAPPY_MONDAY.map((h) => ({
      date: iso(year, h.month, nthMondayOf(year, h.month, h.nth)),
      name: h.name,
      nameJa: h.nameJa,
      nameEn: h.nameEn,
    })),
  ];

  if (equinox) {
    base.push({ date: iso(year, 3, equinox.vernal), name: '춘분의 날', nameJa: '春分の日', nameEn: 'Vernal Equinox Day' });
    base.push({ date: iso(year, 9, equinox.autumnal), name: '추분의 날', nameJa: '秋分の日', nameEn: 'Autumnal Equinox Day' });
  }

  base.sort((a, b) => a.date.localeCompare(b.date));

  const all = [...base];
  const taken = new Set(all.map((h) => h.date));

  // 대체공휴일 — 일요일과 겹치면 다음 '축일이 아닌 날'로 밀린다
  for (const h of base) {
    if (!isSunday(h.date)) continue;
    let candidate = addDays(h.date, 1);
    while (taken.has(candidate)) candidate = addDays(candidate, 1);
    all.push({ date: candidate, name: `대체공휴일 (${h.name})`, nameJa: '振替休日', nameEn: `Substitute Holiday (${h.nameEn})`, derived: 'substitute' });
    taken.add(candidate);
  }

  // 국민의 휴일 — 축일 사이에 낀 평일 하루
  for (const h of [...all]) {
    const gap = addDays(h.date, 1);
    const after = addDays(h.date, 2);
    if (taken.has(gap) || !taken.has(after)) continue;
    if (isSunday(gap)) continue;
    all.push({ date: gap, name: '국민의 휴일', nameJa: '国民の休日', nameEn: 'Citizens’ Holiday', derived: 'bridge' });
    taken.add(gap);
  }

  return all.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * 사이트가 보여줄 기준 연도.
 *
 * 정적 사이트라 빌드 시점 연도가 박힌다. 해가 바뀌어도 지난해 일정이 남지 않도록
 * 날짜에서 계산하고, 빌드를 주기적으로 돌려 갱신한다.
 * 11월부터는 이듬해 여행을 계획하는 시기라 다음 해를 기준으로 삼는다.
 */
export function guideYear(today: Date = new Date()): number {
  return today.getMonth() >= 10 ? today.getFullYear() + 1 : today.getFullYear();
}

/* 구간 이름·설명·조언은 모두 화면 글자라 여기서 한국어로 들고 있으면
   영어·일본어 공휴일 표에 '연말연시'가 그대로 나온다. 문구는 i18n 에 두고
   여기서는 어느 문구를 쓸지와 거기 채울 값만 정한다. */
export interface TravelPeriod {
  id: 'newYear' | 'goldenWeek' | 'obon' | 'silverWeek';
  range: string;
  /** 여행자에게 미치는 영향 */
  impact: 'high' | 'medium';
  /** 그해 사정에 따라 말이 갈리는 구간이 있어 열쇠째로 넘긴다 */
  summaryKey: string;
  adviceKey: string;
  vars: Record<string, string | number>;
}

const WEEKDAY_OFF = (date: string, holidays: Set<string>) => {
  const dow = new Date(`${date}T00:00:00`).getDay();
  return dow === 0 || dow === 6 || holidays.has(date);
};

/** 주어진 날짜를 포함하는 연속 휴무 구간(주말+공휴일)을 찾는다 */
function runAround(date: string, holidays: Set<string>): { start: string; end: string; days: number } | null {
  if (!WEEKDAY_OFF(date, holidays)) return null;
  let start = date;
  let end = date;
  while (WEEKDAY_OFF(addDays(start, -1), holidays)) start = addDays(start, -1);
  while (WEEKDAY_OFF(addDays(end, 1), holidays)) end = addDays(end, 1);
  const days = Math.round(
    (new Date(`${end}T00:00:00`).getTime() - new Date(`${start}T00:00:00`).getTime()) / 86400000
  ) + 1;
  return { start, end, days };
}

const md = (iso: string) => `${Number(iso.slice(5, 7))}.${Number(iso.slice(8, 10))}`;
const fmtRange = (a: string, b: string) =>
  a.slice(0, 4) === b.slice(0, 4)
    ? `${a.slice(0, 4)}.${md(a)} ~ ${md(b)}`
    : `${a.slice(0, 4)}.${md(a)} ~ ${b.slice(0, 4)}.${md(b)}`;

/**
 * 공휴일 하나하나보다 여행자에게 실제로 영향이 큰 건 연휴 구간이다.
 * 구간을 직접 적지 않고 그해 공휴일에서 계산하므로 연도가 바뀌어도 맞는다.
 * 오봉은 법정 공휴일이 아니지만 이동량이 가장 많은 시기라 함께 다룬다.
 */
export function travelPeriodsOf(year: number): TravelPeriod[] {
  // 연말연시 구간은 해를 넘기므로 앞뒤 해의 공휴일까지 모아 둔다
  const holidays = new Set(
    [year - 1, year, year + 1].flatMap((y) => holidaysOf(y).map((h) => h.date))
  );
  const periods: TravelPeriod[] = [];

  /* ── 연말연시 ── */
  /* 법정 공휴일은 1월 1일 하나뿐이라 공휴일만으로 구간을 잡으면 하루로 나온다.
     실제로는 12/29~1/3에 문을 닫는 곳이 많으므로 그 관례 구간을 바닥에 깔고,
     양옆에 붙은 주말까지 늘려 여행자가 체감하는 길이를 보여준다. */
  let nyStart = `${year - 1}-12-29`;
  let nyEnd = `${year}-01-03`;
  while (WEEKDAY_OFF(addDays(nyStart, -1), holidays)) nyStart = addDays(nyStart, -1);
  while (WEEKDAY_OFF(addDays(nyEnd, 1), holidays)) nyEnd = addDays(nyEnd, 1);
  periods.push({
    id: 'newYear',
    range: fmtRange(nyStart, nyEnd),
    impact: 'high',
    summaryKey: 'period.newYear.summary',
    adviceKey: 'period.newYear.advice',
    vars: {},
  });

  /* ── 골든위크 ── */
  const gwRun = runAround(`${year}-05-03`, holidays);
  if (gwRun) {
    // 4/29 쇼와의 날이 구간에 가까우면 함께 묶어 안내한다
    const showa = `${year}-04-29`;
    const showaSeparate = new Date(`${gwRun.start}T00:00:00`).getTime() -
      new Date(`${showa}T00:00:00`).getTime() > 86400000;
    const hasSubstitute = holidaysOf(year).some(
      (h) => h.derived === 'substitute' && h.date >= gwRun.start && h.date <= gwRun.end
    );
    periods.push({
      id: 'goldenWeek',
      range: showaSeparate ? `${year}.4.29 · ${fmtRange(gwRun.start, gwRun.end)}` : fmtRange(gwRun.start, gwRun.end),
      impact: 'high',
      summaryKey: 'period.goldenWeek.summary',
      adviceKey: hasSubstitute ? 'period.goldenWeek.adviceSubstitute' : 'period.goldenWeek.advice',
      vars: { n: gwRun.days, year },
    });
  }

  /* ── 오봉 ── */
  periods.push({
    id: 'obon',
    range: `${year}.8.13 ~ 8.16`,
    impact: 'high',
    summaryKey: 'period.obon.summary',
    adviceKey: 'period.obon.advice',
    vars: {},
  });

  /* ── 실버위크 ── 요일이 맞아떨어지는 해에만 생긴다 */
  const autumnEquinox = holidaysOf(year).find((h) => h.name === '추분의 날');
  const swRun = autumnEquinox ? runAround(autumnEquinox.date, holidays) : null;
  if (swRun && swRun.days >= 4) {
    const bridge = holidaysOf(year).find(
      (h) => h.derived === 'bridge' && h.date >= swRun.start && h.date <= swRun.end
    );
    periods.push({
      id: 'silverWeek',
      range: fmtRange(swRun.start, swRun.end),
      impact: 'medium',
      summaryKey: bridge ? 'period.silverWeek.summaryBridge' : 'period.silverWeek.summary',
      adviceKey: 'period.silverWeek.advice',
      vars: { n: swRun.days, date: bridge ? md(bridge.date) : '' },
    });
  }

  return periods;
}

/**
 * 공휴일 하나하나보다 여행자에게 실제로 영향이 큰 건 연휴 구간이다.
 * 오봉은 법정 공휴일이 아니지만 이동량이 가장 많은 시기라 함께 다룬다.
 */
