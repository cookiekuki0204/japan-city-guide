/** 후쿠오카 겨울 축제·일루미네이션 번역 */
export { vocab } from './_vocab.mjs';

export const guide = {
  en: { title: 'Fukuoka Winter Festivals & Illuminations' },
  ja: { title: '福岡の冬祭り・イルミネーション' },
};

export const events = {
  'fukuoka-christmas-market': {
    en: { name: 'Fukuoka Christmas Market',
      venueName: 'Tenjin City Hall Plaza & Hakata Station Plaza',
      venueAccess: 'Right outside Tenjin or Hakata Station',
      tips: ['Both sites are directly outside a station, which makes them easy to slot into your first evening',
        'The Glühwein mug is taken on a deposit — return it, or keep it as a souvenir'] },
    ja: { name: '福岡クリスマスマーケット',
      venueName: '天神市役所前広場・博多駅前広場',
      venueAccess: '天神駅・博多駅 下車すぐ',
      tips: ['どちらの会場も駅のすぐ前なので、着いた日の夕方の予定に入れやすいです',
        'グリューワインのカップは保証金を預けて受け取り、返すか記念に持ち帰れます'] },
  },
  'mojiko-illumination': {
    en: { name: 'Mojiko Retro Illumination',
      venueName: 'Mojiko Retro district, Kitakyushu',
      venueAccess: '5 min walk from Mojiko Station',
      tips: ['An hour and a half by train from central Fukuoka — set aside half a day'] },
    ja: { name: '門司港レトロ イルミネーション',
      venueName: '門司港レトロ地区（北九州）',
      venueAccess: '門司港駅 徒歩5分',
      tips: ['福岡の市内から電車で一時間半の距離なので、半日の行程を組んでください'] },
  },
  usokae: {
    en: { name: 'Dazaifu Tenmangu Usokae',
      venueName: 'Dazaifu Tenmangu',
      venueAccess: '5 min walk from Dazaifu Station',
      tips: ['The bullfinch figures are handed out and sold at the shrine on the day',
        'To stay for Onisube the same evening, keep the evening free'] },
    ja: { name: '太宰府天満宮 鷽替え',
      venueName: '太宰府天満宮',
      venueAccess: '太宰府駅 徒歩5分',
      tips: ['鷽の木像は当日、神社で配られ、また授与されます',
        '同じ日の夕方の鬼すべまで見るなら、夜の予定を空けておいてください'] },
  },
};
