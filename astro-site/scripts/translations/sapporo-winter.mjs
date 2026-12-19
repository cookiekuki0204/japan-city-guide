/** 삿포로 겨울 축제·일루미네이션 번역 */
export { vocab } from './_vocab.mjs';

export const guide = {
  en: { title: 'Sapporo Winter Festivals & Illuminations' },
  ja: { title: '札幌の冬祭り・イルミネーション' },
};

export const events = {
  'sapporo-snow-festival': {
    en: { name: 'Sapporo Snow Festival',
        crowd: 'Very busy throughout. The sculptures are lit only after dark, so the evening is the most crowded; mornings are better for unhurried photographs.',
        dateLabel: 'Early February, about a week',
        summary: 'The face of winter in Japan — a snow sculpture festival that takes over the city',
        highlights: [
          'Large snow and ice sculptures line 1.5km of Odori Park',
          'The Susukino site is given to ice sculpture, lit at night',
          'The Tsudome site is hands-on — snow slides and the like — which suits children'
        ],
      venueName: 'Odori Park, Susukino & Tsudome',
      venueAccess: 'Right outside Odori Station',
      tips: ['There are three sites and each has a different character. Odori (snow sculpture) then Susukino (ice sculpture) is the better order',
        'It often drops below minus ten. Winter boots and a pair of crampons make it far easier',
        'Lodging in Sapporo fills up months ahead during the festival. Once your dates are set, book the room first'] },
    ja: { name: 'さっぽろ雪まつり',
        crowd: '会期のあいだずっとたいへん混み合います。雪像のライトアップは日が暮れてからなので夕方の時間帯がもっとも混み、写真をゆっくり撮るなら午前のほうが向いています。',
        dateLabel: '2月初旬・約1週間',
        summary: '日本の冬の祭りを代表する、街をまるごと使う雪像の祭り',
        highlights: [
          '大通公園の1.5キロの区間に大きな雪像と氷像が並びます',
          'すすきの会場は氷像が中心で、夜に明かりが入ります',
          'つどーむ会場は雪の滑り台など体験が中心で、子ども連れに向いています'
        ],
      venueName: '大通公園・すすきの・つどーむ',
      venueAccess: '大通駅 下車すぐ',
      tips: ['会場が三か所に分かれ、それぞれ性格が違います。大通（雪像）からすすきの（氷像）へまわる順路が動きやすいです',
        '気温が零下10度を下回る日が多いです。防寒靴と滑り止めがあるとずいぶん楽になります',
        '会期中の札幌市内の宿は数か月前にほぼ埋まります。日程が決まったら宿から押さえてください'] },
  },
  'otaru-snow-light': {
    en: { name: 'Otaru Snow Light Path',
        dateLabel: 'Mid-February, about ten days',
        summary: 'Candles floated along the canal — a quiet, lyrical winter festival',
        highlights: [
          'Candles in glass floats are set on the canal, so light runs across the water',
          'Thousands of small snow lanterns follow the old rail line',
          'Handmade and plain rather than monumental — that is the point of it'
        ],
      venueName: 'Otaru canal & the old Temiya rail line',
      venueAccess: '10 min walk from Otaru Station',
      tips: ['In most years it overlaps with or runs on from the Sapporo Snow Festival, which makes the two easy to combine',
        'It only comes into its own after dark. Arrive late afternoon and stay into the evening'] },
    ja: { name: '小樽雪あかりの路',
        dateLabel: '2月中旬・約10日間',
        summary: '運河にろうそくを浮かべる、静かで叙情的な冬の祭り',
        highlights: [
          'ガラス玉のなかのろうそくを運河に浮かべ、水の上を光が流れます',
          '雪でつくった小さな灯りが数千、旧手宮線に沿って続きます',
          '大きな造形よりも、手づくりの素朴な演出が中心です'
        ],
      venueName: '小樽運河・手宮線跡',
      venueAccess: '小樽駅 徒歩10分',
      tips: ['さっぽろ雪まつりと会期が重なるか続く年が多く、あわせてまわりやすいです',
        '日が落ちてからが本来の姿です。午後遅くに着いて夜まで過ごす行程をおすすめします'] },
  },
  'sounkyo-ice': {
    en: { name: 'Sounkyo Ice Fall Festival',
        dateLabel: 'Late January to mid-March',
        summary: 'Caves and towers of ice, coloured by light, in an onsen town',
        highlights: [
          'You can walk through the ice caves and towers',
          'Lighting that changes colour each night stains the ice through',
          'It sits inside the onsen town, so the festival and a bath go together'
        ],
      venueName: 'Ishikari river bank, Sounkyo Onsen',
      venueAccess: 'About 4 hours by bus from Sapporo',
      tips: ['A day trip from Sapporo is eight hours of travel alone — too much. Stay a night at Sounkyo Onsen',
        'It runs close to two months, so you can come outside the Snow Festival dates and still see it'] },
    ja: { name: '層雲峡 氷瀑まつり',
        dateLabel: '1月下旬〜3月中旬',
        summary: '氷でつくった洞窟と塔を照明で染める、温泉町の祭り',
        highlights: [
          '氷の洞窟と塔を歩いて通り抜けられます',
          '夜ごとに色を変える照明が、氷をまるごと染めます',
          '温泉町のなかにあるため、祭りと湯をあわせて楽しめます'
        ],
      venueName: '層雲峡温泉 石狩川河川敷',
      venueAccess: '札幌からバスで約4時間',
      tips: ['札幌からの日帰りは移動だけで八時間かかり無理があります。層雲峡温泉に一泊する行程をおすすめします',
        '会期が二か月近くと長いため、雪まつりの時期を外しても見られます'] },
  },
  'sapporo-white-illumination': {
    en: { name: 'Sapporo White Illumination',
        dateLabel: 'Late November to mid-March',
        summary: 'The first city illumination held in Japan',
        highlights: [
          'Begun in 1981, Japan\u2019s first city illumination',
          'The Odori Park section runs to mid-March, so the season is long',
          'During the Snow Festival the sculptures and the lights can be seen together'
        ],
      venueName: 'Odori Park & the station-front street',
      venueAccess: 'Right outside Odori Station',
      tips: ['Each section switches off on a different date. Odori Park runs the longest'] },
    ja: { name: 'さっぽろホワイトイルミネーション',
        dateLabel: '11月下旬〜3月中旬',
        summary: '日本でもっとも早くはじまった都市型イルミネーション',
        highlights: [
          '1981年にはじまった、日本で最初の都市イルミネーションです',
          '大通公園の区間は3月中旬まで続き、期間が長いです',
          '雪まつりの時期には雪像と照明を一緒に見られます'
        ],
      venueName: '大通公園・駅前通',
      venueAccess: '大通駅 下車すぐ',
      tips: ['区間ごとに点灯の終わる日が違います。大通公園がもっとも長く続きます'] },
  },
};
