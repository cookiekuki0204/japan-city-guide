/** 후쿠오카 단풍 가이드 번역 */
export { vocab } from './_vocab.mjs';

export const guide = {
  en: { title: 'Fukuoka Autumn Leaf Spots' },
  ja: { title: '福岡の紅葉名所' },
};

export const spots = {
  raizan: {
    en: { name: 'Raizan Sennyo-ji', area: 'Itoshima', tagline: 'A 400-year-old maple',
      description: 'The great maple standing in the grounds, four centuries old, is what the temple is known for. A single tree makes a red roof over you. It is in Itoshima, an hour from Fukuoka by car.',
      tips: ['Numbers are sometimes capped at peak, so check before setting out',
        'Public transport is awkward; a rental car or taxi is easier'] },
    ja: { name: '雷山千如寺', area: '糸島', tagline: '樹齢四百年の大楓',
      description: '境内に立つ樹齢四百年の大きな楓がこの寺の象徴です。一本の木が赤い屋根のような景色をつくり、福岡から車で一時間ほどの糸島にあります。',
      tips: ['見頃には拝観人数を制限することがあるため、訪れる前に確認が必要です',
        '公共交通が不便なのでレンタカーかタクシーが便利です'] },
  },
  ohori: {
    en: { name: 'Ohori Park Japanese Garden', area: 'Chuo', tagline: 'Autumn in a garden beside the lake',
      description: 'A Japanese garden inside a park that wraps around a large lake. When the leaves turn, the pond and the placed stones complete a tidy autumn scene. It is close to the subway, so it fits a day in the city centre.',
      tips: ['The loop around the lake is about 2km — right for one circuit'],
      station: 'Ohorikoen Station' },
    ja: { name: '大濠公園 日本庭園', area: '中央区', tagline: '池のほとりの日本庭園の紅葉',
      description: '大きな池を囲む公園のなかにある日本庭園で、紅葉が色づくと池と庭石が調和した端正な秋の景色になります。地下鉄駅から近く、市街の予定に組み込みやすい場所です。',
      tips: ['池の周遊路は約2キロで、一周するのにちょうどよい長さです'],
      station: '大濠公園駅' },
  },
  akizuki: {
    en: { name: 'Akizuki Castle Ruins', area: 'Asakura', tagline: 'The black-gate maple path of the "little Kyoto"',
      description: 'A town of old castle ruins and samurai houses, called "the little Kyoto of Chikuzen". The maple-lined path before the Kuromon gate on the climb to the ruins is the best known part, and it is pleasantly under-touristed.',
      tips: ['The whole town is walkable — two unhurried hours will cover it'] },
    ja: { name: '秋月城跡', area: '朝倉', tagline: '「小京都」の黒門もみじ道',
      description: '古い城跡と武家屋敷が残り「筑前の小京都」と呼ばれる町です。城跡へ上る黒門前のもみじ道がとりわけ名高く、観光地化が進んでいないため静かに歩けます。',
      tips: ['町全体が歩いてまわれる範囲で、ゆっくり二時間ほどで見てまわれます'] },
  },
  hiraodai: {
    en: { name: 'Hiraodai', area: 'Kitakyushu', tagline: 'A karst plateau of waving pampas grass',
      description: 'One of Japan’s three great karst landscapes — white limestone scattered across grassland. Autumn here is the gold of the pampas plain rather than maples, which makes it the place to go for an autumn that is not red.',
      tips: ['It is a plateau: the wind is strong and it feels colder, so bring a windbreaker'] },
    ja: { name: '平尾台', area: '北九州', tagline: 'ススキが波打つカルスト台地',
      description: '日本三大カルストのひとつで、草原に白い石灰岩が点在する独特の景色です。ここの秋はもみじよりも黄金色に染まるススキの原で、赤い紅葉とは違う秋を見たいときに向いています。',
      tips: ['台地のため風が強く体感温度が低いので、風を防ぐ上着をお持ちください'] },
  },
};
