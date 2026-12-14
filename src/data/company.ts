export const company = {
  name: '주식회사 피키글로벌',
  nameEn: 'Picky Global Ltd.',
  brand: 'PICKYPIC',
  brandKo: '피키픽 포토부스',
  businessNumber: '772-86-02811',
  phone: '(82) 02-338-9181',
  // E.164 for structured data and tel: links. The display string above keeps the
  // domestic trunk 0, which must not be dialled after +82 — "tel:82023389181"
  // (the old value) reached nobody from any phone.
  phoneE164: '+82-2-338-9181',
  phoneTel: 'tel:+82-2-338-9181',
  email: 'pickypic.photobooth@gmail.com',
  // Overseas inquiries (/en pages): shown there and used as the quote form's recipient.
  emailOverseas: 'pickyglobal@gmail.com',
  partnerEmail: 'pickypic.marketing@gmail.com',
  address: '서울특별시 성동구 성수이로18길 31, 풍림테크원 205,206호',
  // Romanised for /en/ — a US B2B buyer checking a supplier should be able to
  // read the address rather than see Hangul they can't verify.
  addressEn: 'Pungnim Techwon 205-206, 31 Seongsui-ro 18-gil, Seongdong-gu, Seoul 04787, Republic of Korea',
  kakaoChannel: '@피키픽 포토부스',
  // _pickypic resolves to an empty, unnamed channel; _qbEMb is "피키픽 포토부스",
  // the one the floating chat button has always used.
  kakaoUrl: 'https://pf.kakao.com/_qbEMb',
  instagram: {
    official: 'pickypic.official',
    global: 'pickypic.global',
    sg: 'pickypic_outlet',
  },
  naverStore: 'https://smartstore.naver.com/pickypicphoto',
  gtmId: 'GTM-KDRFNN4H',
  // SEO & GEO 확장 정보
  foundingDate: '2020',
  url: 'https://picky-pic.com',
  // Symbol mark (337×312). Google ignores organization logos under 112×112,
  // which ruled out the 837×84 wordmark at /images/common/logo-top.png.
  logo: 'https://picky-pic.com/pickypic_logo.png',
  logoWidth: 337,
  logoHeight: 312,
  // 풍림테크원 (성수이로18길 31, 성수동2가 273-10) as Naver's address card pins it.
  // The old 37.5447,127.0561 was Seongsu Station, ~450 m away. Postal code is
  // 04787 for this address (Naver and OpenStreetMap agree), not 04790.
  geo: { lat: 37.54192, lng: 127.06063 } as { lat: number; lng: number } | null,
  sameAs: [
    'https://www.instagram.com/pickypic.official/',
    'https://www.instagram.com/pickypic.global/',
    'https://www.instagram.com/pickypic_outlet/',
    'https://pf.kakao.com/_qbEMb',
    'https://blog.naver.com/pickypicphotobooth',
    'https://smartstore.naver.com/pickypicphoto',
  ],
  description: '피키픽은 2020년 설립된 대한민국 서울 성수동 소재 프리미엄 포토부스 제조·렌탈 전문 기업입니다. 스탠드형, 테이블형, 부스형 등 9종 이상의 포토부스 라인업을 보유하고 있으며, 넷플릭스, 현대자동차, 기아, 뉴발란스, 스타벅스 등 16,000건 이상의 브랜드 팝업 및 기업 행사에 포토부스를 제공하고 현재 500대 이상의 기기가 현장에서 운영되고 있습니다. 모든 기기를 직접 설계·제작하며, 사진 한 장을 20초 안팎에 전혀 다른 연출로 바꿔 주는 AI 포토부스도 운영합니다.',
  descriptionEn: 'PICKYPIC is a premium photo booth manufacturer and rental company founded in 2020, based in Seongsu-dong, Seoul, South Korea. With a lineup of 9+ photo booth models including stand, table, and booth types, PICKYPIC has provided photo booths for over 16,000 brand pop-ups and corporate events with clients like Netflix, Hyundai, Kia, New Balance, and Starbucks, and has more than 500 booths in operation. Every booth is designed and built in-house, and our AI photo booth turns a single shot into a completely different look in about 20 seconds.',
} as const;
