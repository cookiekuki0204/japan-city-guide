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

/** 카드에 띄울 한 줄 — 올해가 큰 행사 해인지 아닌지를 분명히 알려준다 */
export function cycleNote(cycle: Cycle, year: number): string {
  if (isMajorYear(cycle, year)) {
    const base = `${year}년은 ${josa(cycle.majorLabel, '이', '가')} 열리는 해입니다`;
    return cycle.majorNote ? `${base} — ${cycle.majorNote}` : `${base}.`;
  }
  const next = nextMajorYear(cycle, year + 1);
  const minor = cycle.minorLabel
    ? `올해는 규모가 작은 ${cycle.minorLabel}로 진행됩니다. `
    : '올해는 규모가 축소되어 진행됩니다. ';
  return `${minor}다음 ${josa(cycle.majorLabel, '은', '는')} ${next}년입니다.`;
}

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** 'MM-DD' 고정 행사의 그해 요일 */
export function fixedDateNote(fixedDate: string, year: number): string {
  const [m, d] = fixedDate.split('-').map(Number);
  const dow = WEEKDAY[new Date(year, m - 1, d).getDay()];
  const weekend = dow === '토' || dow === '일';
  return weekend
    ? `${year}년 ${m}월 ${d}일은 ${dow}요일입니다. 주말과 겹쳐 더 붐빕니다.`
    : `${year}년 ${m}월 ${d}일은 ${dow}요일입니다. 평일이라 전날 이동해 두면 여유롭습니다.`;
}
