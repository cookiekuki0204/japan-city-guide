/**
 * 도시마다 되풀이되는 낱말 — 분위기와 혼잡도.
 * 각 번역 파일이 이걸 가져다 쓴다. 앞의 밑줄은 번역 대상이 아니라는 표시다.
 */
export const VIBE = {
  '역사적': ['Historic', '歴史的'],
  '파노라마뷰': ['Panoramic', '見晴らし'],
  '경건함': ['Solemn', '荘厳'],
  '차분함': ['Calm', '落ち着き'],
  '고즈넉함': ['Quiet', 'ひそやか'],
  '탁 트임': ['Expansive', '広々'],
  '웅장함': ['Grand', '雄大'],
  '청량함': ['Crisp', '清々しい'],
  '세련됨/힐링': ['Refined', '洗練'],
  '압도적': ['Overwhelming', '圧巻'],
  '우아함': ['Elegant', '優雅'],
  '고요함': ['Hushed', '静けさ'],
  '장엄함': ['Majestic', '荘厳'],
};

export const CROWD = {
  '최상': ['Extremely busy', '非常に混雑'],
  '매우 높음': ['Very busy', '非常に混雑'],
  '높음': ['Busy', '混雑'],
  '보통': ['Moderate', 'ふつう'],
  '낮음': ['Quiet', '空いている'],
};

export const vocab = { vibe: VIBE, crowd: CROWD };
