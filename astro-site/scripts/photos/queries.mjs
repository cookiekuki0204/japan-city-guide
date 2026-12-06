/**
 * 사진이 없는 항목의 일본어 검색어.
 *
 * 키는 콘텐츠의 한국어 이름 — 콘텐츠 JSON과 맞춰 찾기 위한 것이다.
 * 검색어를 일본어로 쓰는 이유는 공용에 일본 장소 사진 대부분이
 * 일본어 설명으로 올라와 있어서다.
 *
 * `slug` 은 저장될 파일 이름이 된다.
 */
export const QUERIES = {
  /* ── 도쿄 ── */
  '리쿠기엔': { q: '六義園 紅葉', slug: 'rikugien_koyo' },
  '메이지진구가이엔 은행나무길': { q: '明治神宮外苑 いちょう並木', slug: 'jingu_gaien_icho' },
  '신주쿠교엔': { q: '新宿御苑 紅葉', slug: 'shinjuku_gyoen_koyo' },
  '이노카시라 공원': { q: '井の頭公園 紅葉', slug: 'inokashira_koyo' },
  '다카오산': { q: '高尾山 紅葉', slug: 'takao_koyo' },
  '산노 마츠리': { q: '山王祭 日枝神社', slug: 'sanno_matsuri' },
  '스미다가와 불꽃놀이': { q: '隅田川花火大会', slug: 'sumidagawa_hanabi' },
  '에도가와 불꽃놀이': { q: '江戸川区花火大会', slug: 'edogawa_hanabi' },
  '진구가이엔 불꽃놀이': { q: '神宮外苑花火大会', slug: 'jingu_gaien_hanabi' },
  '후카가와 하치만 마츠리': { q: '深川八幡祭 富岡八幡宮', slug: 'fukagawa_hachiman' },
  '고엔지 아와 오도리': { q: '高円寺阿波おどり', slug: 'koenji_awa_odori' },
  '마루노우치 일루미네이션': { q: '丸の内イルミネーション', slug: 'marunouchi_illumi' },
  '롯폰기 케야키자카 일루미네이션': { q: '六本木けやき坂 イルミネーション', slug: 'keyakizaka_illumi' },
  '도쿄 미드타운 일루미네이션': { q: '東京ミッドタウン イルミネーション', slug: 'midtown_illumi' },

  /* ── 교토 ── */
  '도후쿠지': { q: '東福寺 通天橋 紅葉', slug: 'tofukuji_koyo' },
  '에이칸도': { q: '永観堂 禅林寺 紅葉', slug: 'eikando_koyo' },
  '난젠지': { q: '南禅寺 紅葉', slug: 'nanzenji_koyo' },
  '기요미즈데라': { q: '清水寺 舞台 紅葉', slug: 'kiyomizudera_koyo' },
  '아라시야마 · 도게쓰교': { q: '嵐山 渡月橋 紅葉', slug: 'arashiyama_koyo' },
  '기온 가모가와 납량 불꽃': { q: '鴨川 京都 夏 夜', slug: 'kamogawa_summer' },
  '요도가와 납량 불꽃 (교토 남부)': { q: '淀川 花火', slug: 'yodogawa_hanabi_kyoto' },
  '기온 마츠리': { q: '祇園祭 山鉾巡行', slug: 'gion_matsuri' },
  '미타라시 다이사이': { q: '下鴨神社 御手洗祭', slug: 'mitarashi_matsuri' },
  '우지가와 불꽃놀이': { q: '宇治川 花火大会', slug: 'ujigawa_hanabi' },
  '다이몬지 고잔 오쿠리비': { q: '五山送り火 大文字', slug: 'gozan_okuribi' },
  '야사카 신사 오케라마이리': { q: '八坂神社 をけら詣り', slug: 'yasaka_okera' },
  '도지 종시장 (시마이코보)': { q: '東寺 弘法市', slug: 'toji_kobo_ichi' },
  '기타노텐만구 매화제': { q: '北野天満宮 梅花祭', slug: 'kitano_baikasai' },

  /* ── 오사카 ── */
  '미노 공원 · 미노 폭포': { q: '箕面大滝 紅葉', slug: 'minoo_koyo' },
  '가쓰오지': { q: '勝尾寺 紅葉', slug: 'katsuoji_koyo' },
  '만박기념공원': { q: '万博記念公園 紅葉', slug: 'banpaku_koyo' },
  '오사카성 공원': { q: '大阪城公園 紅葉', slug: 'osakajo_koyo' },
  '아이젠 마츠리': { q: '愛染堂 勝鬘院', slug: 'aizen_matsuri' },
  '텐진 마츠리 봉납 불꽃': { q: '天神祭 奉納花火', slug: 'tenjin_hanabi' },
  '텐진 마츠리': { q: '天神祭 船渡御', slug: 'tenjin_matsuri' },
  '나니와 요도가와 불꽃놀이': { q: 'なにわ淀川花火大会', slug: 'naniwa_yodogawa_hanabi' },
  'PL 불꽃예술': { q: '富田林 花火', slug: 'pl_hanabi' },
  '기시와다 단지리 마츠리': { q: '岸和田だんじり祭', slug: 'kishiwada_danjiri' },
  '기시와다성': { q: '岸和田城 天守', slug: 'kishiwada_castle' },
  '오사카 히카리 르네상스': { q: '大阪 光のルネサンス 中之島', slug: 'hikari_renaissance' },
  '미도스지 일루미네이션': { q: '御堂筋イルミネーション', slug: 'midosuji_illumi' },
  '스미요시타이샤 하쓰모데': { q: '住吉大社 初詣', slug: 'sumiyoshi_hatsumode' },

  /* ── 나고야 ── */
  '고란케이': { q: '香嵐渓 紅葉', slug: 'korankei_koyo' },
  '도쿠가와엔': { q: '徳川園 紅葉', slug: 'tokugawaen_koyo' },
  '나고야성 니노마루 정원': { q: '名古屋城 二之丸庭園', slug: 'nagoyajo_ninomaru' },
  '이누야마성 주변': { q: '犬山城 紅葉', slug: 'inuyamajo_koyo' },
  '아쓰타 마쓰리': { q: '熱田神宮 尚武祭', slug: 'atsuta_matsuri' },
  '도요타 오이덴 마쓰리 불꽃대회': { q: '豊田おいでんまつり 花火', slug: 'toyota_oiden_hanabi' },
  '나고야항 마쓰리 불꽃대회': { q: '名古屋港 花火', slug: 'nagoyako_hanabi' },
  '오와리 쓰시마 덴노 마쓰리': { q: '尾張津島天王祭 巻藁船', slug: 'tsushima_tenno' },
  '오카자키 성하 불꽃대회': { q: '岡崎城 花火大会', slug: 'okazaki_hanabi' },
  '나고야 마쓰리': { q: '名古屋まつり 郷土英傑行列', slug: 'nagoya_matsuri' },
  '나바나노사토 일루미네이션': { q: 'なばなの里 イルミネーション', slug: 'nabana_illumi' },
  '아쓰타 신궁 하쓰모데': { q: '熱田神宮 初詣', slug: 'atsuta_hatsumode' },
  '나고야 도심 일루미네이션': { q: '名古屋 久屋大通 イルミネーション', slug: 'nagoya_illumi' },

  /* ── 후쿠오카 ── */
  '라이잔 센뇨지': { q: '雷山千如寺 紅葉', slug: 'raizan_sennyoji' },
  '오호리 공원 일본정원': { q: '大濠公園 日本庭園', slug: 'ohori_nihon_teien' },
  '아키즈키 성터': { q: '秋月城跡 紅葉', slug: 'akizuki_koyo' },
  '히라오다이': { q: '平尾台 北九州', slug: 'hiraodai' },
  '하카타 기온 야마카사': { q: '博多祇園山笠 追い山', slug: 'hakata_yamakasa' },
  '나가사키 페론 선수권대회': { q: '長崎ペーロン', slug: 'nagasaki_peron' },
  '후쿠오카 히가시구 불꽃놀이': { q: '海の中道海浜公園 花火', slug: 'uminonakamichi_hanabi' },
  '오이타 다이헤이겐 불꽃놀이': { q: '大分川 花火大会', slug: 'oita_hanabi' },
  '야마가 등롱 마츠리': { q: '山鹿灯籠まつり', slug: 'yamaga_toro' },
  '야츠시로 전국 불꽃 경기대회': { q: '八代 花火大会 球磨川', slug: 'yatsushiro_hanabi' },
  '후쿠오카 크리스마스 마켓': { q: '福岡 クリスマスマーケット', slug: 'fukuoka_xmas_market' },
  '모지코 레트로 일루미네이션': { q: '門司港レトロ 夜景', slug: 'mojiko_retro_night' },
  '다자이후 텐만구 우소카에': { q: '太宰府天満宮 鬼すべ', slug: 'dazaifu_usokae' },

  /* ── 삿포로 ── */
  '소운쿄 · 다이세쓰잔': { q: '層雲峡 大雪山 紅葉', slug: 'sounkyo_koyo' },
  '조잔케이': { q: '定山渓 紅葉', slug: 'jozankei_koyo' },
  '홋카이도대학 은행나무길': { q: '北海道大学 イチョウ並木', slug: 'hokudai_icho' },
  '나카지마 공원': { q: '中島公園 札幌 紅葉', slug: 'nakajima_koyo' },
  '도야코 롱런 불꽃놀이': { q: '洞爺湖 花火', slug: 'toyako_hanabi' },
  '요사코이 소란 마츠리': { q: 'YOSAKOIソーラン祭り', slug: 'yosakoi_soran' },
  '오타루 우시오 마츠리 불꽃': { q: '小樽潮まつり', slug: 'otaru_ushio' },
  '삿포로 여름 축제 (맥주 가든)': { q: '札幌大通公園 ビアガーデン', slug: 'sapporo_beer_garden' },
  '오비히로 다이헤이겐 불꽃': { q: '勝毎花火大会 帯広', slug: 'obihiro_hanabi' },
  '홋카이 본 오도리': { q: '北海盆踊り', slug: 'hokkai_bon_odori' },
  '삿포로 눈축제': { q: 'さっぽろ雪まつり 雪像', slug: 'sapporo_yukimatsuri' },
  '오타루 눈빛의 길': { q: '小樽雪あかりの路', slug: 'otaru_yukiakari' },
  '소운쿄 효바쿠 마쓰리': { q: '層雲峡 氷瀑まつり', slug: 'sounkyo_hyobaku' },
  '삿포로 화이트 일루미네이션': { q: 'さっぽろホワイトイルミネーション', slug: 'sapporo_white_illumi' },
};

/**
 * 1차 검색어가 아무것도 찾지 못했을 때 쓰는 느슨한 검색어.
 *
 * 「장소 + 紅葉」처럼 좁히면 그 계절에 찍힌 사진만 남아 결과가 비는 일이
 * 많았다. 장소 이름만으로 다시 찾으면 대개 걸린다. 다만 계절감이 없는
 * 사진이 섞이므로, 2차 후보는 특히 눈으로 확인해야 한다.
 */
export const FALLBACK = {
  '이노카시라 공원': '井の頭恩賜公園',
  '에이칸도': '永観堂',
  '아라시야마 · 도게쓰교': '渡月橋',
  '기온 가모가와 납량 불꽃': '鴨川 京都',
  '미타라시 다이사이': '下鴨神社',
  '우지가와 불꽃놀이': '宇治川',
  '기타노텐만구 매화제': '北野天満宮 梅',
  '가쓰오지': '勝尾寺',
  '만박기념공원': '万博記念公園',
  '오사카 히카리 르네상스': '中之島 イルミネーション',
  '스미요시타이샤 하쓰모데': '住吉大社 反橋',
  '도쿠가와엔': '徳川園',
  '이누야마성 주변': '犬山城',
  '아쓰타 마쓰리': '熱田神宮',
  '도요타 오이덴 마쓰리 불꽃대회': '豊田おいでんまつり',
  '오와리 쓰시마 덴노 마쓰리': '津島神社',
  '오카자키 성하 불꽃대회': '岡崎城',
  '나고야 마쓰리': '名古屋まつり',
  '라이잔 센뇨지': '雷山千如寺大悲王院',
  '아키즈키 성터': '秋月城跡',
  '후쿠오카 히가시구 불꽃놀이': '海の中道海浜公園',
  '오이타 다이헤이겐 불꽃놀이': '大分川',

  /* 1차 후보가 장소와 맞지 않아 되돌린 것들 */
  '기요미즈데라': '清水寺 舞台',
  '아이젠 마츠리': '愛染堂 勝鬘院',
  'PL 불꽃예술': '富田林 花火',
};
