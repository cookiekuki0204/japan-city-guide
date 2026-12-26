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
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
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
