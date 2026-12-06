/** 후쿠오카 겨울 축제·일루미네이션 번역 */
export { vocab } from './_vocab.mjs';

export const guide = {
  en: { title: 'Fukuoka Winter Festivals & Illuminations' },
  ja: { title: '福岡の冬祭り・イルミネーション' },
};

export const events = {
  'fukuoka-christmas-market': {
    en: { name: 'Fukuoka Christmas Market',
        dateLabel: 'Mid-November to 25 December',
        summary: 'German-style wooden huts in rows — among the best Christmas markets in Japan',
        highlights: [
          'Gl\u00fchwein and sausages from German-style wooden huts',
          'Held at Tenjin and Hakata Station at once, so both are easy to reach',
          'A great tree and lights fill the whole plaza'
        ],
      venueName: 'Tenjin City Hall Plaza & Hakata Station Plaza',
      venueAccess: 'Right outside Tenjin or Hakata Station',
      tips: ['Both sites are directly outside a station, which makes them easy to slot into your first evening',
        'The Glühwein mug is taken on a deposit — return it, or keep it as a souvenir'] },
    ja: { name: '福岡クリスマスマーケット',
        dateLabel: '11月中旬〜12月25日',
        summary: 'ドイツ風の木造の小屋が並ぶ、日本でも指折りのクリスマスマーケット',
        highlights: [
          'ドイツ風の木造小屋でグリューワインとソーセージを売ります',
          '天神と博多駅の二か所で同時に開かれ、行きやすい場所です',
          '大きなクリスマスツリーと照明が広場全体を満たします'
        ],
      venueName: '天神市役所前広場・博多駅前広場',
      venueAccess: '天神駅・博多駅 下車すぐ',
      tips: ['どちらの会場も駅のすぐ前なので、着いた日の夕方の予定に入れやすいです',
        'グリューワインのカップは保証金を預けて受け取り、返すか記念に持ち帰れます'] },
  },
  'mojiko-illumination': {
    en: { name: 'Mojiko Retro Illumination',
        dateLabel: 'Mid-November to mid-February',
        summary: 'Lights over a harbour street of Meiji and Taisho buildings',
        highlights: [
          'The facades of the old harbour buildings are lit, turning the street into a stage',
          'It can be seen together with the night view over the Kanmon Strait'
        ],
      venueName: 'Mojiko Retro district, Kitakyushu',
      venueAccess: '5 min walk from Mojiko Station',
      tips: ['An hour and a half by train from central Fukuoka — set aside half a day'] },
    ja: { name: '門司港レトロ イルミネーション',
        dateLabel: '11月中旬〜2月中旬',
        summary: '明治・大正の建物が残る港の街並みを照らすイルミネーション',
        highlights: [
          '古い港の建物の外壁を照らし、通り全体が舞台になります',
          '関門海峡の夜景とあわせて眺められます'
        ],
      venueName: '門司港レトロ地区（北九州）',
      venueAccess: '門司港駅 徒歩5分',
      tips: ['福岡の市内から電車で一時間半の距離なので、半日の行程を組んでください'] },
  },
  usokae: {
    en: { name: 'Dazaifu Tenmangu Usokae',
        dateLabel: '7 January',
        summary: 'An old shrine rite: exchanging wooden birds to shake off the year\u2019s misfortune',
        highlights: [
          'In the dark, worshippers exchange carved wooden uso (bullfinches) with one another',
          'The idea is to trade away the past year\u2019s falsehoods and bad luck',
          'Onisube, which follows, is counted among Japan\u2019s three great fire festivals'
        ],
      venueName: 'Dazaifu Tenmangu',
      venueAccess: '5 min walk from Dazaifu Station',
      tips: ['The bullfinch figures are handed out and sold at the shrine on the day',
        'To stay for Onisube the same evening, keep the evening free'] },
    ja: { name: '太宰府天満宮 鷽替え',
        dateLabel: '1月7日',
        summary: '木の鳥を取り替え合い、一年の厄を払う古い神事',
        highlights: [
          '暗がりのなか、参拝者どうしが木彫りの鷽を取り替えます',
          '前の年の偽りと厄を替えて落とす、という意味をもつ行事です',
          '続いて行われる鬼すべは、日本三大火祭のひとつに数えられます'
        ],
      venueName: '太宰府天満宮',
      venueAccess: '太宰府駅 徒歩5分',
      tips: ['鷽の木像は当日、神社で配られ、また授与されます',
        '同じ日の夕方の鬼すべまで見るなら、夜の予定を空けておいてください'] },
  },
};
