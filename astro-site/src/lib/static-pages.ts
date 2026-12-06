import type { Locale } from './i18n';

export type StaticPageKey = 'about' | 'contact' | 'privacy';

interface Section {
  heading?: string;
  paragraphs: string[];
  boxed?: boolean;
  muted?: boolean;
}
interface PageContent {
  title: string;
  heading: string;
  /** {year} 자리는 기준 연도로 채워진다 */
  description: string;
  sections: Section[];
}

const CONTACT_EMAIL = 'tokyoshorts99@gmail.com';

export const STATIC_PAGES: Record<Locale, Record<StaticPageKey, PageContent>> = {
  ko: {
    about: {
      title: 'About',
      heading: 'About Japan City Guide',
      description: 'Japan City Guide 소개. {year} 일본 여행을 준비하는 사람을 위한 도시별 가이드, 벚꽃·마쓰리·단풍·겨울 정보 사이트입니다.',
      sections: [{ paragraphs: [
        'Japan City Guide는 일본 여행을 준비하는 사람들을 위한 정보 기반 가이드 서비스입니다.',
        '각 도시별 벚꽃 개화 시기, 명소, 여행 동선을 한눈에 확인할 수 있도록 구성되어 있으며, 실제 여행 경험과 데이터를 바탕으로 실용적인 정보를 제공합니다.',
        '단순한 관광 정보가 아닌, 여행 계획에 바로 활용할 수 있는 콘텐츠를 만드는 것을 목표로 합니다.',
      ] }],
    },
    contact: {
      title: 'Contact',
      heading: 'Contact',
      description: 'Japan City Guide 문의. 콘텐츠 제안, 오류 제보, 광고 문의 등 연락처 안내.',
      sections: [
        { paragraphs: [
          'Japan City Guide에 대한 문의, 제휴 요청, 콘텐츠 관련 제안은 아래 이메일로 연락해 주세요.',
          '여행 정보 오류 수정이나 추가 요청도 언제든 환영합니다.',
        ] },
        { paragraphs: [`📩 ${CONTACT_EMAIL}`], boxed: true },
        { paragraphs: ['* 영업일 기준 1~2일 내 답변드립니다.'], muted: true },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      heading: '개인정보처리방침',
      description: 'Japan City Guide 개인정보처리방침. 사이트 이용 시 수집되는 정보와 처리 방법을 안내합니다.',
      sections: [
        { heading: '1. 수집하는 개인정보', paragraphs: ['본 사이트는 별도의 회원가입 없이 이용 가능하며, 직접적인 개인정보를 수집하지 않습니다. 다만 Google AdSense 및 제휴 링크 이용 과정에서 쿠키가 사용될 수 있습니다.'] },
        { heading: '2. 쿠키의 사용', paragraphs: ['Google은 광고 제공을 위해 쿠키를 사용하며, 사용자의 관심사 기반 광고를 표시할 수 있습니다. 브라우저 설정에서 쿠키를 비활성화할 수 있습니다.'] },
        { heading: '3. 정보의 보관', paragraphs: ['본 사이트는 사용자 데이터를 서버에 저장하지 않으며, 일부 설정은 브라우저 로컬 저장소에 저장될 수 있습니다.'] },
        { heading: '4. 제휴 링크 안내', paragraphs: ['본 사이트는 제휴 링크를 포함할 수 있으며, 해당 링크를 통한 이동 시 수익이 발생할 수 있습니다.'] },
        { heading: '5. 문의', paragraphs: [`개인정보 관련 문의는 ${CONTACT_EMAIL} 으로 연락해 주세요.`] },
      ],
    },
  },
  en: {
    about: {
      title: 'About',
      heading: 'About Japan City Guide',
      description: 'About Japan City Guide — a city-by-city guide to cherry blossoms, summer festivals, autumn leaves and winter in Japan for {year}.',
      sections: [{ paragraphs: [
        'Japan City Guide is an information-first guide for people planning a trip to Japan.',
        'Each city page gathers bloom timing, the spots worth your time and a route that holds together, drawn from real visits and published data.',
        'The aim is not general tourist copy but something you can plan an actual day around.',
      ] }],
    },
    contact: {
      title: 'Contact',
      heading: 'Contact',
      description: 'Contact Japan City Guide — content suggestions, corrections and partnership enquiries.',
      sections: [
        { paragraphs: [
          'For enquiries, partnership requests or content suggestions, please email us.',
          'Corrections and additions to travel information are always welcome.',
        ] },
        { paragraphs: [`📩 ${CONTACT_EMAIL}`], boxed: true },
        { paragraphs: ['* We usually reply within one or two business days.'], muted: true },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      heading: 'Privacy Policy',
      description: 'Japan City Guide privacy policy — what is collected when you use the site, and how it is handled.',
      sections: [
        { heading: '1. Information we collect', paragraphs: ['This site needs no account and collects no personal information directly. Cookies may be used through Google AdSense and affiliate links.'] },
        { heading: '2. Use of cookies', paragraphs: ['Google uses cookies to serve ads and may show interest-based advertising. You can disable cookies in your browser settings.'] },
        { heading: '3. Data storage', paragraphs: ['We store no user data on a server. Some preferences may be kept in your browser’s local storage.'] },
        { heading: '4. Affiliate links', paragraphs: ['This site may contain affiliate links, and we may earn a commission when you follow them.'] },
        { heading: '5. Contact', paragraphs: [`For privacy enquiries, please email ${CONTACT_EMAIL}.`] },
      ],
    },
  },
  ja: {
    about: {
      title: 'About',
      heading: 'Japan City Guide について',
      description: 'Japan City Guide のご紹介。{year}年の日本旅行に向けた、桜・夏祭り・紅葉・冬の都市別ガイドです。',
      sections: [{ paragraphs: [
        'Japan City Guide は、日本旅行を計画する方のための情報中心のガイドです。',
        '都市ごとに開花時期、訪れる価値のある場所、無理のない道順をまとめています。実際の訪問と公開データをもとにしています。',
        '一般的な観光案内ではなく、そのまま一日の予定を組める内容を目指しています。',
      ] }],
    },
    contact: {
      title: 'Contact',
      heading: 'お問い合わせ',
      description: 'Japan City Guide へのお問い合わせ。内容のご提案、誤りのご指摘、提携のご相談。',
      sections: [
        { paragraphs: [
          'お問い合わせ、提携のご相談、内容のご提案は下記メールまでお願いします。',
          '旅行情報の訂正や追加のご要望もいつでも歓迎します。',
        ] },
        { paragraphs: [`📩 ${CONTACT_EMAIL}`], boxed: true },
        { paragraphs: ['※ 営業日基準で1〜2日以内にご返信します。'], muted: true },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      heading: 'プライバシーポリシー',
      description: 'Japan City Guide のプライバシーポリシー。サイト利用時に取得する情報とその取り扱いについて。',
      sections: [
        { heading: '1. 取得する情報', paragraphs: ['当サイトは会員登録なしでご利用いただけ、個人情報を直接取得することはありません。ただし Google AdSense やアフィリエイトリンクの利用過程で Cookie が使われる場合があります。'] },
        { heading: '2. Cookie の利用', paragraphs: ['Google は広告配信のために Cookie を使用し、興味関心に基づく広告を表示することがあります。ブラウザの設定で Cookie を無効にできます。'] },
        { heading: '3. 情報の保管', paragraphs: ['当サイトはサーバーに利用者データを保存しません。一部の設定はブラウザのローカルストレージに保存されることがあります。'] },
        { heading: '4. アフィリエイトリンク', paragraphs: ['当サイトにはアフィリエイトリンクが含まれる場合があり、そこから収益が発生することがあります。'] },
        { heading: '5. お問い合わせ', paragraphs: [`プライバシーに関するお問い合わせは ${CONTACT_EMAIL} までご連絡ください。`] },
      ],
    },
  },
};
