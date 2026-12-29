export const LOCALES = ['ko', 'en', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ko';

export const LOCALE_META: Record<Locale, { label: string; native: string; htmlLang: string }> = {
  ko: { label: 'KO', native: '한국어', htmlLang: 'ko' },
  en: { label: 'EN', native: 'English', htmlLang: 'en' },
  ja: { label: 'JA', native: '日本語', htmlLang: 'ja' },
};

/**
 * 기본 언어(한국어)는 접두사 없이 `/tokyo`, 나머지는 `/en/tokyo` 처럼 붙는다.
 * 기존 한국어 URL이 그대로 유지되어 색인과 리디렉트가 깨지지 않는다.
 */
export function localePath(path: string, locale: Locale): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  const base =
    locale === DEFAULT_LOCALE ? clean : clean === '/' ? `/${locale}` : `/${locale}${clean}`;
  /* 끝의 슬래시는 취향이 아니라 주소의 일부다. 이 사이트는 /en/sakura/index.html
     꼴로 지어지고 GitHub Pages 는 /en/sakura 를 301 로 /en/sakura/ 에 돌려보낸다.
     슬래시 없이 링크하면 사이트 안의 모든 이동이 리디렉션을 한 번 거치고,
     무엇보다 hreflang 이 자기 canonical 과 다른 주소를 가리키게 된다.
     서치 콘솔이 그 95개를 '리디렉션이 포함된 페이지'로 쌓고 있었다. */
  return base.endsWith('/') ? base : `${base}/`;
}

/** URL에서 언어를 읽는다 */
export function localeFromPath(pathname: string): Locale {
  const seg = pathname.split('/').filter(Boolean)[0];
  return (LOCALES as readonly string[]).includes(seg ?? '') ? (seg as Locale) : DEFAULT_LOCALE;
}

/** 언어 접두사를 뗀 경로 — 언어 전환기가 같은 페이지의 다른 언어를 가리킬 때 쓴다 */
export function stripLocale(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if ((LOCALES as readonly string[]).includes(parts[0] ?? '')) parts.shift();
  return `/${parts.join('/')}`;
}

type Dict = Record<string, string>;

const ko: Dict = {
  'status.fullBloom': '만개했어요',

  'status.thisYear': '올해는 {date} {event}',
  'status.inYear': '{year}년에는 {date} {event}',
  'status.bloomed': '개화했어요',
  'status.turned': '단풍이 들었어요',
  'status.early': '평년보다 {n}일 일렀어요',
  'status.late': '평년보다 {n}일 늦었어요',
  'status.onTime': '평년과 같았어요',
  'status.heading': '올해 관측',
  'status.source': '기상청 생물계절관측 자료를 가공했습니다. 공공데이터 이용규약(제1.0판).',
  'status.species': '기상청 {city} 관측목 기준입니다. 산간 지역은 시내보다 이르게 듭니다.',
  'status.speciesNamed': '기상청 {city} 관측목({name}) 기준입니다. 산간 지역은 시내보다 이르게 듭니다.',
  'status.pending': '올해 관측은 아직입니다 — 아래는 평년 기준이에요',

  'when.allTrip': '여행 기간 내내',

  'when.citySpots': '명소 {n}곳',
  'when.cityEvents': '행사 {n}개',
  'when.cityNone': '이 시기엔 조용한 편이에요',

  'when.title': '여행 날짜에 맞춘 일본 여행지',
  'when.description': '여행 날짜만 넣으면 그 기간에 볼 수 있는 일본의 벚꽃·단풍·축제를 6개 도시에서 모아 보여 드립니다.',
  'when.lede': '여행 날짜를 넣어 보세요. 그 기간에 벚꽃이 피는 곳, 단풍이 드는 곳, 축제가 열리는 곳을 도시별로 모아 보여 드립니다.',
  'when.from': '가는 날',
  'when.to': '오는 날',
  'when.nights': '{n}일간',
  'when.cityRank': '이 날짜엔 어느 도시가 좋을까요',
  'when.spots': '이 기간에 볼 수 있는 곳',
  'when.events': '이 기간에 열리는 축제',
  'when.peakOn': '{date} 절정',
  'when.bestDay': '{date}이 가장 좋아요',
  'when.cityAverage': '{city} 평균 기준',
  'when.overlapDays': '여행 중 {n}일 겹침',
  'when.precise': '날짜 확정',
  'when.approx': '대략 이맘때',
  'when.unknown': '일정 확인 필요',
  'when.empty': '이 기간에 절정을 맞는 곳은 찾지 못했어요.',
  'when.emptyHint': '일본의 비수기일 수 있어요. 가까운 시즌은 {season}입니다.',
  'when.invalid': '귀국일이 출발일보다 빠릅니다.',
  'when.tooLong': '기간이 너무 깁니다 — 60일까지 찾을 수 있어요.',
  'when.caveat': '개화·단풍 시기는 평년 기준입니다. 그해 기온에 따라 1~2주 차이가 납니다.',
  'when.viewGuide': '가이드 보기 →',
  'when.scoreFull': '절정',
  'when.scoreGood': '괜찮음',
  'when.scoreEdge': '초입/막바지',
  'when.nav': '날짜별 추천',
  /* 몇 년에 한 번 크게 열리는 마쓰리 안내 — 한국어는 조사가 라벨을 따라 바뀌어
     event-cycle.ts 가 직접 짓는다. 여기 열쇠는 영어·일본어만 쓴다 */
  'cycle.major': '',
  'cycle.majorWithNote': '',
  'cycle.minor': '',
  'cycle.minorPlain': '',
  'cycle.next': '',
  'cycle.weekend': '{date}은 {dow}입니다. 주말과 겹쳐 더 붐빕니다.',
  'cycle.weekday': '{date}은 {dow}입니다. 평일이라 전날 이동해 두면 여유롭습니다.',
  'when.cityHint': '도시를 누르면 그 도시만 모아서 봅니다',
  'when.filterOn': '{city}만 보고 있어요',
  'when.filterClear': '전체 도시 보기',
  'when.cityGuide': '{city} 가이드 →',

  'nav.language': '언어',
  'nav.theme': '다크모드 전환',

  'home.title': '{year} 일본 여행 마스터 가이드',
  'home.description': '{year} 일본 여행 완벽 가이드. 도쿄·오사카·교토·후쿠오카 등 6개 도시의 벚꽃·마쓰리·단풍·겨울 정보를 한번에.',
  'home.heading': '어디로 떠나시나요?',
  'home.sub': '도시별 사계절 가이드를 한 곳에서.',
  'home.cities': '도시',
  'home.seasonNow': '지금은 {season} 시즌',
  'home.seasonCta': '{season} 가이드 보기',

  'season.guideTitle': '일본 {season} 가이드',
  'season.viewGuide': '{season} 가이드 보기',
  'season.winterHolidayNote': '겨울 여행은 연말연시 연휴와 겹치기 쉽습니다. {link}에서 붐비는 기간을 먼저 확인하세요.',
  'season.comingSoon': '준비중',
  'season.spotCount': '명소 {n}곳',
  'season.eventCount': '행사 {n}개',

  'city.pageTitle': '{city} 여행 가이드',
  'city.seasonSection': '{city}의 시즌 가이드',
  'city.neighborhoodSection': '{city}의 동네 딥다이브',

  'spot.nearby': '주변 볼거리',
  'spot.cafes': '카페',
  'spot.restaurants': '맛집',
  'spot.crowd': '혼잡도 {v}',
  'spot.tips': '알아두면 좋은 팁',

  'event.crowd': '혼잡도',
  'event.viewPoints': '관람 포인트',
  'event.food': '먹거리',
  'event.wear': '복장',
  'event.budget': '예산',
  'event.official': '공식 사이트 →',
  'event.unesco': '유네스코 무형유산',

  'tier.best': '대표 명소',
  'tier.famous': '유명 명소',
  'tier.suburb': '근교 명소',
  'cat.matsuri': '마쓰리',
  'cat.hanabi': '하나비',
  'cat.snow': '눈축제',
  'cat.illumination': '일루미네이션',
  'cat.tradition': '전통 행사',

  'peak.sakura.0': '개화',
  'peak.sakura.1': '만개',
  'peak.sakura.2': '엔딩',
  'peak.koyo.0': '물들기 시작',
  'peak.koyo.1': '절정',
  'peak.koyo.2': '낙엽',

  /* 시즌 머리의 타임라인 3칸. 명소 카드의 peak.* 보다 긴 말을 쓴다 */
  'timeline.sakura.0': '개화 시작',
  'timeline.sakura.1': '만개 피크',
  'timeline.sakura.2': '벚꽃 엔딩',
  'timeline.koyo.0': '물들기 시작',
  'timeline.koyo.1': '절정',
  'timeline.koyo.2': '낙엽',
  'peak.default.0': '시작',
  'peak.default.1': '절정',
  'peak.default.2': '마무리',

  /* 연휴 구간 안내. 그해 공휴일에서 계산한 값이 {n}, {year}, {date} 로 들어온다 */
  'period.newYear.name': '연말연시',
  'period.newYear.summary': '설날(1/1)을 낀 최대 명절 연휴. 귀성 이동이 집중된다.',
  'period.newYear.advice': '신칸센과 국내선이 가장 붐비는 시기입니다. 달력상 공휴일은 1/1 하나지만 관례적으로 12/29~1/3은 문을 닫는 개인 상점과 식당이 많으니 영업 여부를 미리 확인하세요. 반대로 신사·사찰은 하쓰모데로 붐빕니다.',
  'period.goldenWeek.name': '골든위크',
  'period.goldenWeek.summary': '쇼와의 날(4/29)로 시작해 {n}일 연휴가 이어진다.',
  'period.goldenWeek.advice': '항공·숙박 요금이 연중 최고 수준으로 오릅니다. 두세 달 전 예약을 권합니다.',
  'period.goldenWeek.adviceSubstitute': '{year}년은 연휴 중 공휴일이 일요일과 겹쳐 대체공휴일이 생기면서 쉬는 날이 늘었습니다. 항공·숙박 요금이 연중 최고 수준이니 두세 달 전 예약을 권합니다.',
  'period.obon.name': '오봉',
  'period.obon.summary': '법정 공휴일은 아니지만 대부분의 회사가 쉬는 최대 귀성 시즌.',
  'period.obon.advice': '공휴일이 아니어서 달력에는 빨간 날이 없지만 실제로는 연중 가장 붐빕니다. 신칸센 지정석은 한 달 전 발매 직후 매진되는 구간이 많습니다.',
  'period.silverWeek.name': '실버위크',
  'period.silverWeek.summary': '가을 공휴일이 이어져 {n}일 연휴가 된다.',
  'period.silverWeek.summaryBridge': '경로의 날과 추분 사이 {date}에 국민의 휴일이 생겨 {n}일 연휴.',
  'period.silverWeek.advice': '이 연휴는 매년 생기지 않고 요일이 맞아떨어지는 해에만 나타납니다. 생기는 해에는 가을 초입 여행 수요가 몰립니다.',

  'shop.heading': '겨울 쇼핑 · 세일',
  'shop.lede': '도시와 상관없이 전국이 거의 같은 일정으로 움직입니다.',
  'shop.caveat': '세일 시작일과 휴무는 점포마다 다릅니다. 위 일정은 일반적인 기준이며, 방문 전 해당 점포 공지를 확인하세요.',
  'shop.fukubukuro.title': '후쿠부쿠로 (복주머니)',
  'shop.fukubukuro.when': '1월 1일 ~ 1월 2일',
  'shop.fukubukuro.body': '내용물을 공개하지 않고 파는 새해 한정 복주머니입니다. 값어치보다 싸게 담는 것이 관례라 인기 브랜드는 개점 전부터 줄이 섭니다. 최근에는 내용을 미리 공개하거나 온라인으로 먼저 파는 곳도 늘었습니다.',
  'shop.fukubukuro.tip': '백화점은 1월 1일 또는 2일에 하쓰우리(첫 판매)로 문을 엽니다. 목표한 매장이 있다면 개점 시각을 미리 확인하세요.',
  'shop.sale.title': '겨울 세일',
  'shop.sale.when': '1월 초 ~ 2월',
  'shop.sale.body': '백화점과 패션 브랜드의 겨울 정기 세일이 새해 첫 영업일에 맞춰 시작됩니다. 초반에는 할인폭이 크지 않다가 1월 중순을 지나며 폭이 커지고, 2월에는 재고 소진 위주로 바뀝니다.',
  'shop.sale.tip': '사이즈 선택지가 중요하면 세일 초반, 가격이 중요하면 1월 중순 이후가 유리합니다.',
  'shop.taxfree.title': '면세 쇼핑',
  'shop.taxfree.when': '연중',
  'shop.taxfree.body': '면세 대응 매장에서 하루 같은 점포 기준 일정 금액 이상을 사면 소비세를 면제받을 수 있습니다. 여권 원본이 필요하며, 결제자와 여권 명의가 같아야 합니다.',
  'shop.taxfree.tip': '면세 기준 금액과 절차는 제도 개정으로 바뀔 수 있습니다. 매장 안내를 확인하세요.',
  'shop.closed.title': '연말연시 휴무',
  'shop.closed.when': '12월 31일 ~ 1월 3일',
  'shop.closed.body': '대형 상업시설은 대체로 문을 열지만, 개인 상점과 노포 식당은 이 기간에 쉬는 곳이 많습니다. 관공서와 은행도 대부분 휴무입니다.',
  'shop.closed.tip': '가려던 식당이 있다면 영업 여부를 미리 확인해두는 편이 안전합니다.',

  'footer.guide': '가이드',
  'footer.site': '사이트',
  'nbhd.headline': '{title} 여행 가이드',
  'nbhd.photoAlt': '{title} 풍경 {n}',
  'seo.eventGuide': '{year} {city} {season} 완벽 가이드. 마쓰리·하나비 {n}개 행사의 일정, 관람 포인트, 혼잡도까지.',
  'seo.spotGuide': '{year} {city} {season} 완벽 가이드. 명소 {n}곳의 시기, 팁, 주변 카페·맛집까지.',

  'hood.eyebrow': 'Neighborhood Deep Dive · {city}',
  'hood.route': '걸어서 도는 순서',
  'hood.routeNote': '시간은 참고용입니다. 순서만 따라가도 동선이 겹치지 않습니다.',
  'hood.seasons': '계절마다 달라지는 얼굴',
  'hood.eat': '먹고 마시기',
  'hood.gallery': '동네 풍경',
  'hood.cards': '한 장씩 넘겨보기',
  'hood.cardsNote': '옆으로 밀어서 볼 수 있습니다.',
  'hood.index': '동네 딥다이브',
  'hood.indexDescription': '도쿄 가구라자카, 나카메구로 등 일본의 동네를 깊이 들여다보는 에디토리얼 가이드.',
  'hood.indexLede': '도시 단위로는 담기지 않는, 한 동네를 깊이 들여다보는 기록.',

  'holiday.title': '{year} 일본 공휴일',
  'holiday.description': '{year}년 일본 공휴일 전체 일정과 골든위크·오봉·실버위크 등 연휴 시기. 여행 계획 전에 붐비는 기간을 미리 확인하세요.',
  'holiday.lede': '항공권과 숙소 값이 뛰고 어디를 가도 붐비는 시기가 있습니다. 날짜를 정하기 전에 먼저 확인하세요.',
  'holiday.periods': '피하거나, 알고 가야 할 연휴',
  'holiday.all': '{year}년 공휴일 전체 · {n}일',
  'holiday.busyHigh': '매우 혼잡',
  'holiday.busy': '혼잡',
  'holiday.substitute': '대체공휴일',
  'holiday.bridge': '연휴 사이 휴일',
  'holiday.month': '{n}월',
  'holiday.noteDerived': '**대체공휴일**은 공휴일이 일요일과 겹칠 때 다음 평일이 쉬는 날이 되는 제도입니다. **연휴 사이 휴일**(국민의 휴일)은 공휴일 사이에 평일 하루가 끼면 그날도 쉬는 규칙입니다.',
  'holiday.noteEquinox': '춘분·추분은 천문 계산으로 정해져 해마다 날짜가 달라지며, 전년도 2월 관보로 확정 공고됩니다.',
  'holiday.noteObon': '오봉(8월 중순)은 법정 공휴일이 아니지만 대부분의 기업이 쉬어 실제 이동량은 연중 최고 수준입니다.',

  'notFound.title': '페이지를 찾을 수 없습니다',
  'notFound.body': '사이트 구조가 바뀌면서 주소가 달라졌을 수 있습니다. 아래에서 다시 찾아보세요.',
  'notFound.seasons': '시즌',

  'ad.sponsored': 'Sponsored',
  'footer.holidays': '공휴일',
};

const en: Dict = {
  'status.fullBloom': 'full bloom',

  'status.thisYear': 'This year: {event} on {date}',
  'status.inYear': 'In {year}: {event} on {date}',
  'status.bloomed': 'first bloom',
  'status.turned': 'leaves turned',
  'status.early': '{n} days earlier than the long-term average',
  'status.late': '{n} days later than the long-term average',
  'status.onTime': 'right on the long-term average',
  'status.heading': "This year's observation",
  'status.source': 'Adapted from Japan Meteorological Agency phenological observations. Public Data Licence 1.0.',
  'status.species': 'Measured at the JMA reference tree in {city}. Mountain areas turn earlier than the city.',
  'status.speciesNamed': 'Measured at the JMA reference tree in {city} ({name}). Mountain areas turn earlier than the city.',
  'status.pending': 'No observation yet this year — the dates below are long-term averages',

  'when.allTrip': 'Runs throughout',

  'when.citySpots': '{n} spots',
  'when.cityEvents': '{n} events',
  'when.cityNone': 'A quiet stretch here',

  'when.title': 'Where to go on your dates',
  'when.description': 'Enter your travel dates and see the cherry blossoms, autumn leaves and festivals you can catch across six Japanese cities.',
  'when.lede': 'Tell us when you are going. We will gather the blossoms, autumn leaves and festivals that fall within your dates, city by city.',
  'when.from': 'Depart',
  'when.to': 'Return',
  'when.nights': '{n} days',
  'when.cityRank': 'Which city suits these dates',
  'when.spots': 'In season while you are there',
  'when.events': 'Festivals during your stay',
  'when.peakOn': 'Peaks {date}',
  'when.bestDay': 'Best on {date}',
  'when.cityAverage': '{city} average',
  'when.overlapDays': '{n} days overlap',
  'when.precise': 'Date confirmed',
  'when.approx': 'Approximate',
  'when.unknown': 'Check official dates',
  'when.empty': 'Nothing comes into season on those dates.',
  'when.emptyHint': 'That may be an off-season stretch. The nearest season is {season}.',
  'when.invalid': 'Your return date is before your departure.',
  'when.tooLong': 'That range is too long — up to 60 days.',
  'when.caveat': 'Bloom and foliage dates are long-term averages. A warm or cold year shifts them by one to two weeks.',
  'when.viewGuide': 'Open guide →',
  'when.scoreFull': 'Peak',
  'when.scoreGood': 'Good',
  'when.scoreEdge': 'Early / late',
  'when.nav': 'By your dates',
  'cycle.major': '{year} is a {label} year.',
  'cycle.majorWithNote': '{year} is a {label} year — {note}',
  'cycle.minor': 'This year runs on a smaller scale, as {label}.',
  'cycle.minorPlain': 'This year runs on a reduced scale.',
  'cycle.next': 'The next {label} falls in {year}.',
  'cycle.weekend': '{date} is a {dow}. It falls on the weekend, so expect bigger crowds.',
  'cycle.weekday': '{date} is a {dow}. It is a weekday, so travelling the night before leaves you unhurried.',
  'when.cityHint': 'Tap a city to see only its picks',
  'when.filterOn': 'Showing {city} only',
  'when.filterClear': 'Show all cities',
  'when.cityGuide': 'Open the {city} guide →',

  'nav.language': 'Language',
  'nav.theme': 'Toggle dark mode',

  'home.title': 'Japan Travel Guide {year}',
  'home.description': 'A complete {year} guide to Japan — cherry blossoms, summer festivals, autumn leaves and winter across Tokyo, Osaka, Kyoto, Fukuoka, Sapporo and Nagoya.',
  'home.heading': 'Where are you headed?',
  'home.sub': 'Four seasons, six cities, one guide.',
  'home.cities': 'Cities',
  'home.seasonNow': "It's {season} season",
  'home.seasonCta': 'See the {season} guide',

  'season.guideTitle': 'Japan {season} Guide',
  'season.viewGuide': 'View {season} guide',
  'season.winterHolidayNote': 'Winter trips often overlap the New Year holidays. Check the busy dates on the {link} page first.',
  'season.comingSoon': 'Coming soon',
  'season.spotCount': '{n} spots',
  'season.eventCount': '{n} events',

  'city.pageTitle': '{city} Travel Guide',
  'city.seasonSection': 'Seasonal guides in {city}',
  'city.neighborhoodSection': 'Neighborhood deep dives in {city}',

  'spot.nearby': 'Nearby',
  'spot.cafes': 'Cafés',
  'spot.restaurants': 'Restaurants',
  'spot.crowd': 'Crowds: {v}',
  'spot.tips': 'Good to know',

  'event.crowd': 'Crowds',
  'event.viewPoints': 'Where to watch',
  'event.food': 'What to eat',
  'event.wear': 'What to wear',
  'event.budget': 'Budget',
  'event.official': 'Official site →',
  'event.unesco': 'UNESCO Intangible Heritage',

  'tier.best': 'Top spots',
  'tier.famous': 'Popular spots',
  'tier.suburb': 'Day trips',
  'cat.matsuri': 'Matsuri',
  'cat.hanabi': 'Hanabi',
  'cat.snow': 'Snow festivals',
  'cat.illumination': 'Illuminations',
  'cat.tradition': 'Traditional events',

  'peak.sakura.0': 'First bloom',
  'peak.sakura.1': 'Full bloom',
  'peak.sakura.2': 'Falling',
  'peak.koyo.0': 'Turning',
  'peak.koyo.1': 'Peak',
  'peak.koyo.2': 'Falling',

  'timeline.sakura.0': 'First blossom',
  'timeline.sakura.1': 'Full bloom',
  'timeline.sakura.2': 'Petals fall',
  'timeline.koyo.0': 'Colour starts',
  'timeline.koyo.1': 'Peak colour',
  'timeline.koyo.2': 'Leaves fall',
  'peak.default.0': 'Starts',
  'peak.default.1': 'Peak',
  'peak.default.2': 'Ends',

  'period.newYear.name': 'New Year',
  'period.newYear.summary': 'The longest holiday of the year, around New Year’s Day. Almost everyone travels home.',
  'period.newYear.advice': 'Shinkansen and domestic flights are at their busiest. Only 1 January is a public holiday, but independent shops and restaurants customarily close from 29 December to 3 January — check before you go. Shrines and temples, by contrast, are packed for hatsumode.',
  'period.goldenWeek.name': 'Golden Week',
  'period.goldenWeek.summary': 'Starts with Showa Day on 29 April and runs {n} days.',
  'period.goldenWeek.advice': 'Flights and hotels hit their highest prices of the year. Book two or three months ahead.',
  'period.goldenWeek.adviceSubstitute': 'In {year} a holiday falls on a Sunday, so a substitute holiday adds another day off. Flights and hotels are at their yearly peak — book two or three months ahead.',
  'period.obon.name': 'Obon',
  'period.obon.summary': 'Not a public holiday, but most companies close. The biggest homecoming season of the year.',
  'period.obon.advice': 'Nothing is marked red on the calendar, yet this is the busiest week of the year. Reserved Shinkansen seats sell out on many routes as soon as they go on sale a month ahead.',
  'period.silverWeek.name': 'Silver Week',
  'period.silverWeek.summary': 'Autumn holidays line up into a {n}-day break.',
  'period.silverWeek.summaryBridge': 'A Citizens’ Holiday falls on {date}, between Respect for the Aged Day and the equinox, making a {n}-day break.',
  'period.silverWeek.advice': 'This break does not come every year — only when the weekdays line up. In the years it does, early-autumn travel demand concentrates here.',

  'shop.heading': 'Winter shopping and sales',
  'shop.lede': 'These run to much the same calendar nationwide, whichever city you are in.',
  'shop.caveat': 'Start dates and closing days vary by shop. The dates above are the usual pattern — check the shop’s own notice before you go.',
  'shop.fukubukuro.title': 'Fukubukuro (lucky bags)',
  'shop.fukubukuro.when': '1–2 January',
  'shop.fukubukuro.body': 'New Year bags sold without revealing what is inside. They are customarily worth more than the asking price, so queues form at popular brands before the doors open. More shops now publish the contents in advance or sell online first.',
  'shop.fukubukuro.tip': 'Department stores open for hatsuuri — the first sale of the year — on 1 or 2 January. If you have a shop in mind, check its opening time ahead.',
  'shop.sale.title': 'Winter sales',
  'shop.sale.when': 'Early January to February',
  'shop.sale.body': 'Department stores and fashion brands start their winter sales on the first trading day of the year. Discounts are modest at first, deepen after mid-January, and turn into clearance through February.',
  'shop.sale.tip': 'Go early if you need your size, after mid-January if you want the lower price.',
  'shop.taxfree.title': 'Tax-free shopping',
  'shop.taxfree.when': 'All year',
  'shop.taxfree.body': 'Spend above a set amount in one day at one tax-free shop and the consumption tax is waived. You need your actual passport, and the person paying must be the passport holder.',
  'shop.taxfree.tip': 'The threshold and the procedure change when the scheme is revised. Check the notice in the shop.',
  'shop.closed.title': 'New Year closures',
  'shop.closed.when': '31 December to 3 January',
  'shop.closed.body': 'Large shopping centres mostly stay open, but independent shops and long-established restaurants often close for these days. Government offices and banks are closed too.',
  'shop.closed.tip': 'If there is a restaurant you mean to visit, check its hours in advance.',

  'footer.guide': 'Guides',
  'footer.site': 'Site',
  'nbhd.headline': '{title} travel guide',
  'nbhd.photoAlt': '{title} view {n}',
  'seo.eventGuide': 'The complete {year} guide to {season} in {city}: dates, viewing spots and crowd levels for {n} festivals and fireworks.',
  'seo.spotGuide': 'The complete {year} guide to {season} in {city}: timing, tips and nearby cafés and restaurants for {n} spots.',

  'hood.eyebrow': 'Neighborhood Deep Dive · {city}',
  'hood.route': 'A walking route',
  'hood.routeNote': 'Times are a guide. Follow the order and you will not double back.',
  'hood.seasons': 'How it changes by season',
  'hood.eat': 'Eat and drink',
  'hood.gallery': 'Around the neighborhood',
  'hood.cards': 'Swipe through',
  'hood.cardsNote': 'Scroll sideways to see more.',
  'hood.index': 'Neighborhood deep dives',
  'hood.indexDescription': 'Editorial guides that look closely at one Tokyo neighborhood at a time — Kagurazaka, Nakameguro and more.',
  'hood.indexLede': 'What a city-level guide cannot hold: one neighborhood, looked at closely.',

  'holiday.title': 'Japanese Public Holidays {year}',
  'holiday.description': 'Every {year} public holiday in Japan, plus Golden Week, Obon and Silver Week. Check the busy periods before you pick your dates.',
  'holiday.lede': 'Some weeks send flight and hotel prices soaring and fill every station. Check them before you choose your dates.',
  'holiday.periods': 'Holiday periods to plan around',
  'holiday.all': 'All {year} holidays · {n} days',
  'holiday.busyHigh': 'Very busy',
  'holiday.busy': 'Busy',
  'holiday.substitute': 'Substitute holiday',
  'holiday.bridge': 'Bridge holiday',
  'holiday.month': '{n}',
  'holiday.noteDerived': 'A **substitute holiday** falls on the next working day when a public holiday lands on a Sunday. A **bridge holiday** (Citizens’ Holiday) is a single weekday sandwiched between two public holidays.',
  'holiday.noteEquinox': 'The equinox days are set by astronomical calculation, so the dates shift each year and are confirmed in the official gazette the previous February.',
  'holiday.noteObon': 'Obon (mid-August) is not a statutory holiday, but most companies close and travel volumes are the highest of the year.',

  'notFound.title': 'Page not found',
  'notFound.body': 'The site structure changed, so this address may have moved. Try one of these instead.',
  'notFound.seasons': 'Seasons',

  'ad.sponsored': 'Sponsored',
  'footer.holidays': 'Holidays',
};

const ja: Dict = {
  'status.fullBloom': '満開になりました',

  'status.thisYear': '今年は{date}に{event}',
  'status.inYear': '{year}年は{date}に{event}',
  'status.bloomed': '開花しました',
  'status.turned': '紅葉しました',
  'status.early': '平年より{n}日早め',
  'status.late': '平年より{n}日遅め',
  'status.onTime': '平年並み',
  'status.heading': '今年の観測',
  'status.source': '気象庁の生物季節観測をもとに加工して作成。公共データ利用規約（第1.0版）。',
  'status.species': '気象庁の{city}標本木による観測です。山間部は市街地より早く色づきます。',
  'status.speciesNamed': '気象庁の{city}標本木（{name}）による観測です。山間部は市街地より早く色づきます。',
  'status.pending': '今年の観測はまだです — 以下は平年値です',

  'when.allTrip': '旅行中ずっと',

  'when.citySpots': '名所{n}か所',
  'when.cityEvents': '行事{n}件',
  'when.cityNone': 'この時期は落ち着いています',

  'when.title': '旅行の日程に合う行き先',
  'when.description': '旅行の日程を入れるだけで、その期間に楽しめる日本の桜・紅葉・祭りを6都市からまとめてご案内します。',
  'when.lede': '旅行の日程を入れてみてください。その期間に咲く桜、色づく紅葉、開かれる祭りを都市ごとにまとめてご案内します。',
  'when.from': '出発',
  'when.to': '帰国',
  'when.nights': '{n}日間',
  'when.cityRank': 'この日程ならどの都市へ',
  'when.spots': 'この期間に見られる場所',
  'when.events': 'この期間に開かれる祭り',
  'when.peakOn': '{date}が見頃',
  'when.bestDay': '{date}が一番よい日',
  'when.cityAverage': '{city}の平年値',
  'when.overlapDays': '旅行中{n}日間重なります',
  'when.precise': '日程確定',
  'when.approx': 'おおよその時期',
  'when.unknown': '日程は公式で確認',
  'when.empty': 'この期間に見頃を迎える場所は見つかりませんでした。',
  'when.emptyHint': '端境期かもしれません。最も近いシーズンは{season}です。',
  'when.invalid': '帰国日が出発日より前です。',
  'when.tooLong': '期間が長すぎます — 60日までです。',
  'when.caveat': '開花・紅葉の時期は平年値です。その年の気温で1〜2週間ずれます。',
  'when.viewGuide': 'ガイドを見る →',
  'when.scoreFull': '見頃',
  'when.scoreGood': '良好',
  'when.scoreEdge': '咲き始め・終わり',
  'when.nav': '日程で探す',
  'cycle.major': '{year}年は{label}が行われる年です。',
  'cycle.majorWithNote': '{year}年は{label}が行われる年です — {note}',
  'cycle.minor': '今年は規模の小さい{label}として行われます。',
  'cycle.minorPlain': '今年は規模を縮小して行われます。',
  'cycle.next': '次の{label}は{year}年です。',
  'cycle.weekend': '{date}は{dow}です。週末と重なるため、いっそう混み合います。',
  'cycle.weekday': '{date}は{dow}です。平日なので前日に移動しておくとゆとりがあります。',
  'when.cityHint': '都市を選ぶと、その都市だけにしぼれます',
  'when.filterOn': '{city}だけを表示中',
  'when.filterClear': 'すべての都市を見る',
  'when.cityGuide': '{city}のガイドへ →',

  'nav.language': '言語',
  'nav.theme': 'ダークモード切替',

  'home.title': '{year} 日本旅行マスターガイド',
  'home.description': '{year}年の日本旅行完全ガイド。東京・大阪・京都・福岡・札幌・名古屋の桜、夏祭り、紅葉、冬の情報をまとめて。',
  'home.heading': 'どこへ行きますか？',
  'home.sub': '六つの都市の四季を、ひとつのガイドで。',
  'home.cities': '都市',
  'home.seasonNow': 'いまは{season}のシーズン',
  'home.seasonCta': '{season}ガイドを見る',

  'season.guideTitle': '日本の{season}ガイド',
  'season.viewGuide': '{season}ガイドを見る',
  'season.winterHolidayNote': '冬の旅行は年末年始の連休と重なりがちです。まず{link}で混雑時期をご確認ください。',
  'season.comingSoon': '準備中',
  'season.spotCount': '名所{n}か所',
  'season.eventCount': '行事{n}件',

  'city.pageTitle': '{city}旅行ガイド',
  'city.seasonSection': '{city}のシーズンガイド',
  'city.neighborhoodSection': '{city}の街歩きガイド',

  'spot.nearby': '周辺の見どころ',
  'spot.cafes': 'カフェ',
  'spot.restaurants': '食事',
  'spot.crowd': '混雑度 {v}',
  'spot.tips': '知っておきたいこと',

  'event.crowd': '混雑度',
  'event.viewPoints': '観覧ポイント',
  'event.food': '食べもの',
  'event.wear': '服装',
  'event.budget': '予算',
  'event.official': '公式サイト →',
  'event.unesco': 'ユネスコ無形文化遺産',

  'tier.best': '代表的な名所',
  'tier.famous': '人気の名所',
  'tier.suburb': '近郊の名所',
  'cat.matsuri': '祭り',
  'cat.hanabi': '花火',
  'cat.snow': '雪まつり',
  'cat.illumination': 'イルミネーション',
  'cat.tradition': '伝統行事',

  'peak.sakura.0': '開花',
  'peak.sakura.1': '満開',
  'peak.sakura.2': '散り始め',
  'peak.koyo.0': '色づき始め',
  'peak.koyo.1': '見頃',
  'peak.koyo.2': '落葉',

  'timeline.sakura.0': '開花',
  'timeline.sakura.1': '満開',
  'timeline.sakura.2': '散り始め',
  'timeline.koyo.0': '色づき始め',
  'timeline.koyo.1': '見頃',
  'timeline.koyo.2': '落葉',
  'peak.default.0': '始まり',
  'peak.default.1': 'ピーク',
  'peak.default.2': '終わり',

  'period.newYear.name': '年末年始',
  'period.newYear.summary': '元日を挟む一年で最も長い休み。帰省の移動が集中します。',
  'period.newYear.advice': '新幹線と国内線が最も混み合う時期です。暦のうえでの祝日は元日だけですが、12月29日〜1月3日は慣例として休む個人商店や飲食店が多いので、営業を先に確認してください。逆に神社・寺院は初詣で混雑します。',
  'period.goldenWeek.name': 'ゴールデンウィーク',
  'period.goldenWeek.summary': '昭和の日（4月29日）から始まり、{n}日間の連休になります。',
  'period.goldenWeek.advice': '航空券と宿泊料金が年間で最も高くなります。2〜3か月前の予約をおすすめします。',
  'period.goldenWeek.adviceSubstitute': '{year}年は連休中の祝日が日曜と重なり、振替休日で休みが一日増えます。航空券と宿泊料金は年間で最高水準ですので、2〜3か月前の予約をおすすめします。',
  'period.obon.name': 'お盆',
  'period.obon.summary': '法定の祝日ではありませんが、多くの会社が休む最大の帰省シーズンです。',
  'period.obon.advice': '祝日ではないので暦に赤い日はありませんが、実際には一年で最も混雑します。新幹線の指定席は、一か月前の発売直後に売り切れる区間が多くあります。',
  'period.silverWeek.name': 'シルバーウィーク',
  'period.silverWeek.summary': '秋の祝日が続いて{n}日間の連休になります。',
  'period.silverWeek.summaryBridge': '敬老の日と秋分の間の{date}に国民の休日ができ、{n}日間の連休になります。',
  'period.silverWeek.advice': 'この連休は毎年あるわけではなく、曜日の並びが合う年にだけ生まれます。できる年は初秋の旅行需要がここに集まります。',

  'shop.heading': '冬の買い物・セール',
  'shop.lede': '都市にかかわらず、全国ほぼ同じ日程で動きます。',
  'shop.caveat': 'セールの開始日や休業日は店舗ごとに異なります。上記は一般的な目安ですので、訪問前に各店舗のお知らせをご確認ください。',
  'shop.fukubukuro.title': '福袋',
  'shop.fukubukuro.when': '1月1日〜1月2日',
  'shop.fukubukuro.body': '中身を公開せずに売られる新年限定の袋です。値段以上の品を詰めるのが通例で、人気ブランドには開店前から列ができます。近年は中身を事前に公開したり、オンラインで先に売る店も増えました。',
  'shop.fukubukuro.tip': '百貨店は1月1日または2日に初売りで開店します。目当ての店があれば開店時刻を先に確認してください。',
  'shop.sale.title': '冬のセール',
  'shop.sale.when': '1月上旬〜2月',
  'shop.sale.body': '百貨店やファッションブランドの冬の定期セールが、年始の営業初日に合わせて始まります。初めは割引幅が小さく、1月中旬を過ぎると大きくなり、2月は在庫処分が中心になります。',
  'shop.sale.tip': 'サイズの選択肢を重視するならセール前半、価格を重視するなら1月中旬以降が有利です。',
  'shop.taxfree.title': '免税ショッピング',
  'shop.taxfree.when': '通年',
  'shop.taxfree.body': '免税対応店で同一店舗・同一日に一定額以上を購入すると、消費税が免除されます。パスポートの原本が必要で、支払う方とパスポートの名義が同じである必要があります。',
  'shop.taxfree.tip': '免税の基準額や手続きは制度改正で変わることがあります。店頭の案内をご確認ください。',
  'shop.closed.title': '年末年始の休業',
  'shop.closed.when': '12月31日〜1月3日',
  'shop.closed.body': '大型商業施設はおおむね営業しますが、個人商店や老舗の飲食店はこの期間に休むところが多くあります。官公庁や銀行もほとんどが休業です。',
  'shop.closed.tip': '行きたいお店があれば、営業しているかを先に確認しておくと安心です。',

  'footer.guide': 'ガイド',
  'footer.site': 'サイト',
  'nbhd.headline': '{title} 旅行ガイド',
  'nbhd.photoAlt': '{title}の風景 {n}',
  'seo.eventGuide': '{year}年{city}の{season}完全ガイド。祭り・花火{n}件の日程、観覧ポイント、混雑度まで。',
  'seo.spotGuide': '{year}年{city}の{season}完全ガイド。名所{n}か所の時期、コツ、周辺のカフェ・グルメまで。',

  'hood.eyebrow': 'Neighborhood Deep Dive · {city}',
  'hood.route': '歩いてまわる順路',
  'hood.routeNote': '時間は目安です。順番どおりに歩けば道が重なりません。',
  'hood.seasons': '季節ごとに変わる表情',
  'hood.eat': '食べる・飲む',
  'hood.gallery': '街の風景',
  'hood.cards': '一枚ずつ見る',
  'hood.cardsNote': '横にスワイプできます。',
  'hood.index': '街歩きガイド',
  'hood.indexDescription': '神楽坂や中目黒など、日本の街をひとつずつ掘り下げるエディトリアルガイド。',
  'hood.indexLede': '都市単位では収まらない、ひとつの街を深く見つめた記録。',

  'holiday.title': '{year}年 日本の祝日',
  'holiday.description': '{year}年の日本の祝日一覧と、ゴールデンウィーク・お盆・シルバーウィークなどの連休。日程を決める前に混雑時期をご確認ください。',
  'holiday.lede': '航空券も宿も高くなり、どこへ行っても混み合う時期があります。日程を決める前にご確認ください。',
  'holiday.periods': '押さえておきたい連休',
  'holiday.all': '{year}年の祝日 全{n}日',
  'holiday.busyHigh': '非常に混雑',
  'holiday.busy': '混雑',
  'holiday.substitute': '振替休日',
  'holiday.bridge': '国民の休日',
  'holiday.month': '{n}月',
  'holiday.noteDerived': '**振替休日**は祝日が日曜と重なったとき、次の平日が休みになる制度です。**国民の休日**は祝日にはさまれた平日が休みになる規定です。',
  'holiday.noteEquinox': '春分・秋分は天文計算で決まり年ごとに日付が変わります。前年2月の官報で確定します。',
  'holiday.noteObon': 'お盆（8月中旬）は法定祝日ではありませんが、多くの企業が休むため移動量は年間で最も多くなります。',

  'notFound.title': 'ページが見つかりません',
  'notFound.body': 'サイト構成の変更でURLが変わった可能性があります。下からお探しください。',
  'notFound.seasons': 'シーズン',

  'ad.sponsored': 'Sponsored',
  'footer.holidays': '祝日',
};

const DICTS: Record<Locale, Dict> = { ko, en, ja };

/**
 * UI 문구를 가져온다. `{name}` 자리는 vars 로 채운다.
 * 번역이 비어 있으면 한국어로 떨어져 화면이 비지 않는다.
 */
export function useTranslations(locale: Locale) {
  return function t(key: string, vars?: Record<string, string | number>): string {
    const raw = DICTS[locale]?.[key] ?? DICTS[DEFAULT_LOCALE][key] ?? key;
    if (!vars) return raw;
    return raw.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
  };
}

/**
 * 시즌 이름과 소개 문구.
 * season.ts 의 SEASON_META 는 한국어 기준이라, 화면에 쓰는 이름은 여기서 가져온다.
 */
export const SEASON_TEXT: Record<Locale, Record<string, { label: string; blurb: string }>> = {
  ko: {
    sakura: { label: '사쿠라', blurb: '도시별 벚꽃 개화 시기와 명소를 비교해 보세요.' },
    matsuri: { label: '여름 마쓰리', blurb: '마쓰리의 열기와 하나비의 밤하늘까지, 일본의 여름 축제.' },
    koyo: { label: '단풍', blurb: '가을 단풍 절정 시기와 명소를 도시별로.' },
    winter: { label: '겨울', blurb: '눈축제와 겨울 세일, 그리고 일본 공휴일 정보까지.' },
  },
  en: {
    sakura: { label: 'Cherry Blossom', blurb: 'Compare bloom timing and the best spots, city by city.' },
    matsuri: { label: 'Summer Festivals', blurb: 'Matsuri heat and fireworks over the night sky — summer in Japan.' },
    koyo: { label: 'Autumn Leaves', blurb: 'Peak foliage timing and where to see it, city by city.' },
    winter: { label: 'Winter', blurb: 'Snow festivals, winter sales and the public holiday calendar.' },
  },
  ja: {
    sakura: { label: '桜', blurb: '都市ごとの開花時期と名所を見くらべて。' },
    matsuri: { label: '夏祭り', blurb: '祭りの熱気と夜空の花火まで、日本の夏。' },
    koyo: { label: '紅葉', blurb: '見頃の時期と名所を都市ごとに。' },
    winter: { label: '冬', blurb: '雪まつりと冬のセール、そして祝日情報まで。' },
  },
};

/** 도시 이름 — 콘텐츠에는 한국어만 있으므로 표시용 번역을 여기 둔다 */
export const CITY_TEXT: Record<Locale, Record<string, string>> = {
  ko: { tokyo: '도쿄', osaka: '오사카', kyoto: '교토', fukuoka: '후쿠오카', sapporo: '삿포로', nagoya: '나고야' },
  en: { tokyo: 'Tokyo', osaka: 'Osaka', kyoto: 'Kyoto', fukuoka: 'Fukuoka', sapporo: 'Sapporo', nagoya: 'Nagoya' },
  ja: { tokyo: '東京', osaka: '大阪', kyoto: '京都', fukuoka: '福岡', sapporo: '札幌', nagoya: '名古屋' },
};

export const cityName = (id: string, locale: Locale, fallback: string) =>
  CITY_TEXT[locale]?.[id] ?? fallback;

export const seasonText = (type: string, locale: Locale) =>
  SEASON_TEXT[locale]?.[type] ?? SEASON_TEXT[DEFAULT_LOCALE][type];
