# 피키픽 SEO · GEO · 전환 마케팅 감사 (2026-12-16)

picky-pic.com의 실제 사이트와 저장소 코드(`main` 57fbe35 기준)를 함께 봤다. 2026-10-30 점검([seo-audit-2026-10.md](seo-audit-2026-10.md)) 뒤 무엇이 남았고 무엇이 새로 보이는지 정리했다.
이 문서는 **분석과 준비**만 담는다. 프로덕션 코드, Sanity 데이터, Vercel·GTM 설정은 바꾸지 않았다. 개선 작업은 `specs/` 초안 6개로 나눠 두었다(7장).

**신호등 기준**: 🟢 잘 되어 있음 · 🟡 동작하지만 손해를 보고 있음 · 🔴 성과를 직접 깎고 있음

**측정 방법과 한계**
- HTML·헤더·사이트맵은 2026-12-16 운영 사이트를 `curl`로 받아 분석했다.
- 성능은 이 PC(서울)에서 Lighthouse 12를 돌린 값이다(모바일, 시뮬레이션 스로틀링, 1회 측정). PageSpeed Insights API는 일일 할당량이 차서 쓰지 못했다. 그래서 **실사용자 데이터(CrUX)는 없다.** Search Console의 Core Web Vitals 보고서와 함께 봐야 한다.
- 네이버·구글 검색 결과는 이 환경에서 볼 수 없었다(네이버는 스크립트 화면만 응답). 순위는 10월 리포트의 1회 조회 값만 있다.
- GTM은 공개 컨테이너 파일(`gtm.js?id=GTM-KDRFNN4H`, 버전 47)을 내려받아 태그와 트리거를 읽었다.

---

## 0. 한눈에 보기

| 영역 | 신호 | 한 줄 요약 |
|---|---|---|
| 기술 SEO: 인덱싱·리다이렉트·404 | 🟢 | 10월에 고친 것이 모두 운영에서 동작한다 |
| 기술 SEO: 메타·OG·구조화 데이터 | 🟢 | 20개 페이지 모두 JSON-LD 파싱 오류 0, canonical 일치 |
| 성능(Core Web Vitals) | 🔴 | 모바일 성능 43~51점, LCP 6.1~10.5초. 외부 스크립트가 약 880KB |
| 모바일·접근성 | 🟡 | 접근성 82~92점. 대비·터치 영역 문제가 모든 페이지에 있다 |
| 다국어 SEO | 🔴 | EN/JP 문구 850키×2언어가 검색엔진·AI에 보이지 않는다. 영문 주소는 2개뿐 |
| GEO: 인용하기 좋은 구조 | 🟡 | FAQ·정의문은 있지만 날짜·출처·수치 근거가 페이지에 없다 |
| GEO: 엔티티 일관성 | 🟡 | 주소·전화는 통일. 고객사·실적 수치가 파일마다 다르다 |
| GEO: llms.txt·AI 크롤러 | 🟢 | 모든 AI 크롤러를 허용하고 llms.txt도 충실하다. 다만 내용이 빈약한 글을 사례로 소개한다 |
| 콘텐츠·키워드 커버리지 | 🟡 | 핵심 랜딩 8개는 있지만 블로그 7편, 마지막 갱신 11월 4일 |
| 지역 SEO | 🔴(확인 필요) | 10월에 지적한 스마트플레이스 업종 오류가 고쳐졌는지 확인하지 못했다 |
| 전환 트래킹 | 🔴 | GTM이 **모든 페이지에서 Meta Lead를 보낸다**. 사이트 `generate_lead`를 받는 태그는 0개 |
| 전환 UX·신뢰 요소 | 🟡 | 렌탈 폼은 좋다. 홈 화면에 사례·로고·후기·CTA 섹션이 없다 |

---

## 1. 기술 SEO

### 1-1. 인덱싱 🟢

| 항목 | 결과 | 근거 |
|---|---|---|
| robots.txt | 한 그룹(`*`)으로 `/api/`·`/studio`만 막는다. 사이트맵 4개를 적었다 | `public/robots.txt` |
| 사이트맵 | 인덱스 1개 + 하위 4개. 정적 107 · 블로그 8 · 포트폴리오 82 · 이미지 84 URL | `/sitemap-index.xml`, `astro.config.mjs:57-120` |
| 끝 슬래시 | `/rental/`, `/en/`, `/blog/`, `/portfolio/` 모두 301로 슬래시 없는 주소로 간다 | `vercel.json` 마지막 redirect |
| 호스트 통일 | `www.`·`http://` 모두 `https://picky-pic.com/`으로 간다(301/308) | curl -I |
| 404 | `/nope-xyz`, `/blog/nope-xyz` 모두 404. `/api/sanity` GET은 405 | curl |
| noindex | `/shop`은 canonical 없음 + noindex, `/admin`은 `X-Robots-Tag` | `BaseLayout.astro:178-182` |
| 봇 차단 | GPTBot·PerplexityBot·Googlebot UA 모두 200, 같은 HTML(70,882B) | curl (UA 4종) |

**남은 문제**
- 🟡 사이트맵에 블로그 글이 **7편뿐**이고, 4편의 lastmod가 2026-11-04 하루에 몰려 있다. 실제 수정일이 아니라 일괄 저장한 날짜로 보인다.
- 🟡 `robots.txt`가 `sitemap-index.xml`과 하위 사이트맵 3개를 함께 적는다. 문제는 없지만 인덱스 하나만 적으면 관리가 쉽다.

### 1-2. 메타·OG·구조화 데이터 🟢

20개 주요 페이지를 분석했다(스크립트: 각 HTML에서 `<title>`, description, canonical, H1, JSON-LD 파싱).

- **title**: 28~50자. 모든 페이지에 키워드와 브랜드가 들어 있다. 페이지끼리 키워드가 겹치지 않는다.
- **description**: 65~185자. `/blog`(65자)만 짧다.
- **H1**: 모든 색인 페이지에 1개씩 있다. 다만 AI 페이지 3곳의 H1은 카피 문장이라 키워드가 없다.
  - `/ai-photobooth`: "한 장 찍으면, 완전히 다른 내가 나옵니다"
  - `/ai-personal-color`, `/skincode`도 같은 형식
- **JSON-LD**: 파싱 오류 0. `@id` 그래프(`src/data/structuredData.ts`)로 Organization·WebSite·WebPage·BreadcrumbList·FAQPage·Service·ItemList가 연결된다.
- **OG**: 기본 이미지 1440×930에 크기 태그가 있다. 페이지별 og:image는 일부만 있다.

**남은 문제**
- 🟡 블로그 `BlogPosting.author`가 회사(`#organization`)다. 사람 저자(이름·직함)가 없다. AI 답변 엔진과 Google E-E-A-T 모두 사람 저자를 더 믿는다.
- 🟡 랜딩 페이지 8곳에 `dateModified`나 "최종 업데이트" 표시가 없다. 가격·절차처럼 바뀌는 정보는 날짜가 있어야 인용된다.
- 🟡 `Review`·`AggregateRating`이 없다. 후기 자체가 사이트에 없어서다(5-3).

### 1-3. 내부 링크·이미지 🟢/🟡

- 🟢 홈 본문에서 랜딩 7곳으로 링크한다(`src/pages/index.astro:5-13`). 모든 페이지가 메뉴·푸터로 22~31개 내부 링크를 가진다.
- 🟢 alt가 없는 이미지는 모두 장식용(`alt="" role="presentation"`)이거나 JS가 채우는 모달 이미지다.
- 🟡 **블로그 글 본문에서 서비스 페이지로 가는 링크가 0개다.** 예: `/blog/car-brand-event-photobooth-rental-cases-2026` 본문에 `/rental`, `/corporate-event` 링크가 없다. 10월 리포트의 "첫 세 문단 안에 서비스 링크" 규칙이 아직 적용되지 않았다.
- 🟡 `/rental` 이미지 `rental-1~9.jpg`가 JPG 원본이다. Lighthouse 추정으로 반응형 크기로 387KB, WebP로 272KB를 줄일 수 있다.
- 🟡 `/photobooth-rental`, `/popup-photobooth`, `/corporate-event`는 반응형 이미지로 693~854KB를 줄일 수 있다.

### 1-4. Core Web Vitals 🔴

Lighthouse 모바일(시뮬레이션 Moto G, 4G 스로틀링), 2026-12-16, 1회 측정:

| 페이지 | 성능 | LCP | TBT | FCP | CLS | 전송량 | LCP 요소 |
|---|---|---|---|---|---|---|---|
| `/` | 48 | 6.4s | 810ms | 4.2s | 0 | 1,168KiB | 모바일 히어로 이미지 |
| `/rental` | 50 | 8.1s | 550ms | 4.6s | 0 | 1,615KiB | 히어로 설명 문단(텍스트) |
| `/photobooth-rental` | 46 | 7.6s | 620ms | 5.6s | 0 | 2,096KiB | 소개 문단(텍스트) |
| `/corporate-event` | 49 | 6.6s | 640ms | 4.7s | 0 | 1,907KiB | 소개 문단(텍스트) |
| `/popup-photobooth` | 43 | 7.6s | 740ms | 6.0s | 0 | 2,123KiB | 소개 문단(텍스트) |
| `/portfolio` | 51 | 10.5s | 950ms | 2.0s | 0 | 1,562KiB | 첫 Sanity 썸네일 |
| `/blog` | 46 | 7.2s | 640ms | 5.4s | 0 | 1,334KiB | 첫 Sanity 이미지 |
| `/en` | 48 | 6.1s | 900ms | 3.8s | 0 | 2,005KiB | 모바일 히어로 이미지 |

기준: Google의 "좋음"은 LCP 2.5초 이하, CLS 0.1 이하다. CLS는 10월(0.22)보다 좋아졌다. **LCP는 모든 페이지가 "나쁨"(4초 초과) 구간이다.**

**원인** (`/rental` 기준 Lighthouse 진단)

1. **렌더링 차단 Google Fonts CSS**
   - `fonts.googleapis.com/css2?...Noto+Sans+KR`가 FCP를 1.1초 늦춘다.
   - Google Fonts에서 받는 양만 278KiB다.
   - 텍스트가 LCP인 페이지 4곳은 이 글꼴이 늦게 와서 LCP도 함께 늦어진다.
2. **외부 스크립트 약 880KiB, 메인 스레드 차단 약 770ms**
   - Facebook: 296KiB, 차단 454ms. 픽셀 2개 + 같은 픽셀 중복 설치.
   - Google Tag Manager·gtag: 309KiB, 차단 311ms.
   - 안 쓰는 JS: gtag 73KiB, gtm 63KiB, Meta config 45KiB, fbevents 33KiB.
3. **자체 JS**
   - i18n 번들 191KB(gzip 약 58KB). ko·en·jp 사전 850키×3을 **모든 페이지가 통째로** 받는다.
   - GSAP 번들 116KB(gzip 약 45KB). 둘 다 `BaseLayout.astro:302-305`에서 모든 페이지에 들어간다.
4. **이미지**: 위 1-3 참고. `/portfolio`는 LCP 이미지가 지연 로딩 대상과 섞여 늦게 뜬다(10.5초).

**Meta 픽셀 중복**: 홈 HTML에서 `fbq('init', '1971393370916797')`가 두 번 나온다.
- 한 번은 관리자 Meta Pixel ID 칸(`BaseLayout.astro:168-178`)에서 나온다.
- 다른 한 번은 관리자 Head Meta Tags 칸에서 나온다.
- 10월 리포트 3장 13번에서 지적했는데 아직 그대로다.
- GTM에는 다른 픽셀(`1403027191230254`) 태그가 또 있다.

### 1-5. 모바일·접근성 🟡

- 접근성 점수: 82(`/rental`) ~ 92(`/en`)
- 모든 페이지에서 실패한 항목:
  - `color-contrast`: 회색 보조 문구
  - `target-size`: 언어 전환 버튼과 푸터 링크
  - `list`: 목록 마크업
- `/rental`에는 `aria-prohibited-attr`가 있다. 홈에는 `heading-order`, `image-aspect-ratio`, `image-size-responsive`가 있다.
- 10월 이후 스펙(`specs/skincode.md` AC-10)에 375px 폭에서 8px 가로 넘침이 사이트 공통 현상으로 남아 있다.
- SEO 점수는 8개 페이지 모두 100이다(뷰포트·크롤링·메타 기본 항목).

---

## 2. 다국어 SEO 🔴

### 지금 구조
- 한국어 페이지는 같은 주소에서 `data-i18n` 속성(페이지 465곳 + 공통 영역)을 JS로 바꿔 EN/JP를 보여 준다(`src/i18n/i18n.ts:38-75`).
- 서버가 보내는 HTML은 **항상 한국어**다. EN/JP 문구는 JS 번들 안에만 있다.
- 별도 영문 주소는 `/en`, `/en/singapore-photobooth` 2개다. hreflang은 `/` ↔ `/en` 한 쌍만 있다(`src/data/i18nPairs.ts:21-25`).
- 일본어 주소는 하나도 없다.

### 영향
| 문제 | 크기 |
|---|---|
| 번역 사전 850키 × (en+jp)가 검색엔진·AI에 보이지 않는다 | 한국어 페이지 18곳의 영문·일문 버전이 색인 대상이 아니다 |
| 일본어 검색·일본어 AI 답변에 사이트가 나올 길이 없다 | JP 주소 0개, `inLanguage`에도 ja 없음(`structuredData.ts:161`) |
| 영문 검색은 `/en` 2페이지로만 들어온다 | "photo booth rental Seoul/Korea", "receipt photo booth", "AI photo booth Korea" 같은 검색어를 받을 페이지가 없다 |
| JS를 실행하는 Googlebot도 언어 전환은 클릭이 필요해서 실행하지 않는다 | 사용자가 EN을 눌러야만 영문이 된다 |
| 언어 전환 시 `visibility:hidden`으로 최대 2초 숨김 | 재방문 EN/JP 사용자의 LCP를 늦춘다(`BaseLayout.astro:251-266`) |

**판단**: 한국어 검색 성과에는 손해가 없다. 서버 HTML이 한국어라 한국어 색인은 깨끗하다. 손해는 **해외 수요(싱가포르·일본·영미권 구매자)를 검색과 AI 답변에서 받지 못하는 기회비용**이다. 해외 판매를 다시 연 지금(`specs/en-shop-menu.md`, 2026-12-15) 우선순위가 올라갔다.

**권장 방향**: 해외 매출 비중과 목표 시장에 따라 고른다.
- A. 해외 타깃 페이지 5~8개를 `/en/*`으로 따로 쓰고 hreflang으로 짝짓는다. 문구는 직역하지 않고 해외 구매자에 맞게 쓴다.
- B. 18개 페이지 전체를 `/en/*`·`/ja/*` 정적 주소로 만든다. 번역 사전을 그대로 쓴다.

B는 규모가 크고 `/en` 랜딩(해외 구매자용 카피)과 내용이 겹친다. **A부터 시작하는 것을 권한다** → `specs/i18n-static-urls-hreflang.md`

---

## 3. GEO (생성형 AI 답변 엔진)

### 3-1. 인용하기 좋은 구조 🟡

| 신호 | 상태 | 근거 |
|---|---|---|
| 정의문 | 🟢 | 홈 H1 아래에 "피키픽은 … 포토키오스크 전문 제작·렌탈 기업입니다"가 있다(`index.astro:29-33`). `/photobooth-rental`의 Service description에도 있다 |
| FAQ | 🟢 | 랜딩 9곳에 FAQPage. `/en/singapore-photobooth`에도 있다 |
| 수치 | 🟡 | "16,000건", "500대", "9종", "20초"는 반복해서 나온다. **근거(기간·집계 기준)가 없다** |
| 비교표 | 🟡 | `/photobooth-purchase`에 구매 vs 렌탈 비교가 있다. 모델 비교표(크기·인화 규격·적합 행사)와 "업체 고를 때 확인할 것" 표는 없다 |
| 가격 범위 | 🔴 | 가격 정보가 없다(기업행사 FAQ 일부만 있음). "포토부스 대여 비용"은 AI 답변이 가장 많이 받는 질문이다 |
| 저자·날짜 | 🔴 | 랜딩에는 업데이트 날짜가 없다. 블로그 저자는 회사명뿐이다 |
| 출처 | 🟡 | 사례 페이지 82건이 있지만 랜딩 FAQ에서 사례로 링크하지 않는다 |

**경쟁사 대조**
- 캐럿(`carat.im/b2b/ai-photobooth/rental`) 대여 페이지의 H2 구성:
  - "포토부스 대여 조건 한눈에 보기"
  - "대여 진행 절차"
  - "키오스크 2종 사양"
  - "업체 비교 시 확인할 포함 범위"
  - "포토부스 대여 자주 묻는 질문"
- AI가 그대로 잘라 쓸 수 있는 표 형식이고, 피키픽 `/photobooth-rental`보다 한국어 본문이 약 2배다(3,108자 vs 1,589자).

→ `specs/geo-page-summaries.md`

### 3-2. 엔티티 일관성 🟡

- 🟢 회사명·주소(성수이로18길 31, 04787)·전화(02-338-9181 / +82-2-338-9181)·카카오(`_qbEMb`)가 홈·회사소개·렌탈·JSON-LD·llms.txt에서 같다.
- 🟡 **고객사 목록이 다르다.**
  - `src/data/company.ts:52-53` description: "넷플릭스, **현대자동차**, 기아, 뉴발란스, 스타벅스"
  - `public/llms.txt`: 현대자동차가 빠져 있다
  - 10월 리포트에서 "현대자동차 근거 확인 필요"로 남긴 항목이다. JSON-LD는 지금도 현대자동차를 말한다.
- 🟡 "9종" / "9종 이상" / "9+ models"가 섞여 있다(홈 description "9종 이상", llms.txt "nine models").
- 🟡 설립 연도: JSON-LD와 llms.txt는 2020년이다. 10월 리포트는 "2021 브랜드 · 2022 법인"과 대조가 필요하다고 남겼다.
- 🟡 `sameAs` 6개는 인스타 3, 카카오, 네이버 블로그, 스마트스토어다(`company.ts:44-51`).
  - YouTube, LinkedIn, 네이버 플레이스, 구글 비즈니스 프로필 URL이 없다.
  - `pickypic_outlet` 계정은 10월에 "확인 필요"로 남긴 항목이다.

### 3-3. llms.txt 🟢

- 회사 사실·라인업·페이지 목록을 영어+한국어로 정리했다(`public/llms.txt`). 품질이 좋은 편이다.
- 🟡 "Case studies"에 스포티파이 글을 올렸다. 이 글은 **본문 한국어 209자**로, 10월에 "안녕하세요 반갑습니다 한 줄뿐"이라고 지적한 그 글이다. AI가 따라가면 빈 페이지를 만난다.
- 🟡 사례 82건 중 3건만 소개한다.
  - 경쟁사 아우라픽(`aurapic.kr/llms.txt`)은 "운영 사례 (최근 60건 / 전체 173건)"를 날짜·장소·기기 유형과 함께 나열한다.
  - 예: "이승윤 콘서트 [0] · 무빙형 · 고양 킨텍스 · 2026-12-11".
  - 빌드 때 Sanity 포트폴리오로 자동 생성하면 같은 수준이 된다.

### 3-4. AI 크롤러 🟢

- robots.txt가 모든 봇을 `*` 한 그룹으로 허용한다. GPTBot·OAI-SearchBot·PerplexityBot·ClaudeBot·Google-Extended를 명시적으로 환영한다는 주석도 있다.
- 실제 응답도 같다(200, 동일 HTML). 서버 렌더링이라 AI 크롤러가 JS 없이 한국어 본문을 읽는다.

### 3-5. 브랜드 언급·리뷰 신호 🔴

- 사이트 안에 **고객 후기가 없다.**
- 외부 언급은 이 환경에서 확인하지 못했다. 10월 기준으로는 네이버 블로그(blog.naver.com/pickypicphotobooth)가 "피키픽" 검색 결과 대부분을 차지했다.
- AI 답변 엔진은 제3자 언급(언론, 리뷰, 커뮤니티, 비교 글)을 많이 인용한다. 경쟁사 아우라픽은 brunch(`brunch.co.kr/@aurapic`)에 업체 선정 가이드를 써서, 업체 선택 검색 결과에 자기 기준을 심어 두었다.

---

## 4. 콘텐츠·키워드

### 4-1. 핵심 키워드별 랜딩 커버리지

| 검색 의도 | 랜딩 | 상태 |
|---|---|---|
| 포토부스 대여 / 렌탈 | `/photobooth-rental`(안내), `/rental`(견적) | 🟢 있음. 10월 네이버 "포토부스 렌탈" 1페이지 밖 |
| 포토부스 구매 / 판매 | `/photobooth-purchase` | 🟢 10월 네이버 1위 |
| 기업행사 / 사내행사 / 송년회 | `/corporate-event` | 🟡 페이지 하나에 의도가 몰려 있다. 송년회·체육대회 시즌 글이 없다 |
| 팝업스토어 포토부스 | `/popup-photobooth` | 🟢 |
| 영수증 사진기 / 레트로 | `/retro-photobooth` | 🟢 |
| AI 포토부스 | `/ai-photobooth` + 갤러리 | 🟢 |
| 퍼스널컬러 / 스킨 분석 키오스크 | `/ai-personal-color`, `/skincode` | 🟢 신규 |
| 포토부스 창업 / 무인사진관 | `/photobooth-startup` | 🟢 |
| **대학 축제 / 콘서트·페스티벌 포토부스** | 없음 | 🔴 아우라픽의 주력 사례 분야(사례 173건 중 다수) |
| **지역 + 포토부스 대여**(부산·대구·제주·경기 등) | 없음 | 🔴 llms.txt·FAQ에 "전국"만 있다 |
| **포토부스 대여 비용 / 가격** | 없음 | 🔴 질문형 수요가 가장 큰데 답할 페이지가 없다 |
| 하이앵글 포토부스 / 네컷 포토부스 대여 | 없음 | 🟡 아우라픽·캐럿이 쓰는 용어 |
| 결혼식 포토부스 | (의도적으로 뺌, #21) | — 사업 방침이므로 다루지 않는다 |

### 4-2. 블로그 공백 🔴

- 공개 글 **7편**, 마지막 수정 2026-11-04. 10월 리포트에서 세운 "주 1편 × 12주" 계획은 아직 시작되지 않았다.
- 10월에 지적한 글 3편이 그대로다.
  - `pickypic-photobooth-rental-purchase-guide-2026`: "수익"·"결제" 문구가 남아 있다.
  - `model-house-photobooth-rental-guide-2026`: "수익"·"결제" 문구가 남아 있다.
  - 스포티파이 글: 본문 209자.
- 경쟁사의 콘텐츠 양
  - 캐럿 B2B 사이트맵: 775 URL. 그중 포토부스 "event-ideas" 가이드 58편, 포트폴리오 36건.
  - 아우라픽 사이트맵: 187 URL. 운영 사례 173건, 최신 사례는 어제(2026-12-15).
  - 피키픽: 포트폴리오 82건 + 블로그 7편.
- 시즌 콘텐츠도 없다. 12월은 송년회·연말 행사 수요가 가장 큰 달이다. 캐럿은 "크리스마스 포토존 아이디어 12가지"를 올려 두었다.

### 4-3. 지역 SEO 🔴(확인 필요)

- 사이트 쪽은 준비돼 있다. LocalBusiness 주소·좌표(`structuredData.ts:110-128`)가 있고 우편번호도 바로잡았다.
- 10월 리포트 3장 5·11번의 외부 작업은 이번에 확인하지 못했다. 사장님이 확인해 주셔야 한다.
  - 네이버 스마트플레이스 업종 "소프트웨어개발" → 포토부스/행사 대여로 변경
  - 주소 갱신, 옛 602호 등록 정리
  - Google 비즈니스 프로필 등록
- 변경을 마치면 플레이스·비즈니스 프로필 URL을 `sameAs`에 넣어야 엔티티가 연결된다.

---

## 5. 전환·트래킹

### 5-1. GTM·GA4 이벤트 🔴

GTM 컨테이너 버전 47(공개 `gtm.js`를 내려받아 파싱):

| 태그 | 트리거 | 문제 |
|---|---|---|
| GA4 구성 `G-YG5KHLQHJ9` | 초기화 | 정상 |
| GA4 이벤트 `rental_inquiry_submit` | `/rental`에서 `#inquiry-result-confirm` 클릭 | 결과 팝업의 확인 버튼이라 **전송 실패도 전환으로 잡힌다** |
| 네이버 전환(`wcs.trans` lead) | 위와 같음 | 위와 같음 |
| Meta 픽셀 `1403027191230254` | All Pages | 사이트 픽셀(`1971393370916797`)과 따로 돈다 |
| **`fbq("track","Lead")`** | **All Pages(`gtm.js`)** | **모든 페이지뷰가 Lead가 된다.** 페이지의 모든 픽셀이 이 Lead를 받는다 |
| 네이버 공통 `wcs_do` | All Pages | 사이트 `naverAnalyticsId`와 겹치는지 확인 필요 |

**사이트 쪽은 이미 준비돼 있다**
- `generate_lead`(성공 시에만, `form_id` 포함): `rental.astro:800`, `collaboration.astro:408`, `en/index.astro:481`
- `form_error`: 위 세 파일
- `contact_click`(전화·카카오·이메일·스마트스토어 + 위치): `BaseLayout.astro:466-484`

**이 이벤트를 받는 GTM 트리거가 하나도 없다.** 그래서 GA4에는 실제 문의 수가 없고, Meta 광고는 가짜 Lead로 최적화되고 있다. 10월 리포트 3장 3번 그대로다. 광고비를 쓰고 있다면 가장 먼저 고칠 일이다.

→ `specs/conversion-tracking.md`

### 5-2. CTA·폼 흐름 🟡

- 🟢 렌탈 폼(`/rental`): 기기 9종을 라디오로 고르고, AI 촬영·래핑을 묻고, 개인정보 동의를 받는다. "영업시간 기준 1시간 안에 안내"라는 응답 약속이 description에 있다. 성공·실패 이벤트도 갖췄다.
- 🟢 플로팅 버튼: 카카오 상담 + 렌탈문의(`FloatingContactButton.astro:14,28`)
- 🔴 **홈이 얇다.** 홈은 히어로 슬라이더 + 소개 문단 1개 + 팝업이 전부다(`index.astro`, 홈 본문 한국어 484자).
  - 이미 만들어 둔 `ClientLogos`, `WhyPickyPic`, `ProductCategories`, `CtaSection` 컴포넌트를 어디에서도 쓰지 않는다.
  - 처음 온 B2B 담당자가 홈에서 사례·고객사·진행 절차·견적 CTA를 볼 수 없다.
- 🟡 히어로 버튼 3개 중 "구매"가 외부 스마트스토어로 나간다. 렌탈 문의보다 시선을 먼저 끈다.
- 🟡 견적 기준(최소 4시간, 수도권 밖 운송비 등)과 취소 규정이 한곳에 없다. 경쟁사 빌리픽은 숨고 프로필에 취소 환불 규정까지 적어 두었다.

### 5-3. 신뢰 요소 🟡

- 🟢 포트폴리오 82건. 브랜드명(넷플릭스·올리브영·피그마 등)이 title에 들어 있다.
- 🟢 `/en`에는 `LogoWall`·`ProofBand`가 있다. 한국어 페이지에는 없다.
- 🔴 후기·평점 0건. 담당자 인용("○○ 브랜드 마케터")도 없다.
- 🟡 사례 상세에 행사 날짜·장소·사용 기기·결과(촬영 수, 인화 수)가 일관되게 없다. 아우라픽은 사례마다 "기기 유형 · 장소 · 날짜"를 붙인다.

→ `specs/home-conversion-renewal.md`

---

## 6. 경쟁 비교

비교 대상은 검색 결과에 기업행사·팝업 포토부스 렌탈로 함께 나온 두 곳이다.
- 아우라픽: 주식회사 앤솔로지클럽. 렌탈 전문.
- 캐럿: AI 포토부스·AI 영상 B2B.

빌리픽은 공식 사이트를 찾지 못해 숨고 프로필 정보만 참고했다. 모든 수치는 2026-12-16 각 사이트의 공개 HTML·사이트맵 기준이다.

| 항목 | 피키픽 | 아우라픽 (aurapic.kr) | 캐럿 (carat.im/b2b) |
|---|---|---|---|
| 포지션 | 제조사 + 렌탈 + 판매, 9종 | 렌탈 전문, 부스 3형태, 자체 촬영 프로그램 | AI 포토부스 키오스크 2종 + AI 영상 |
| 홈/대여 title | 포토부스 대여 · 렌탈 · 매매 전문 | 포토부스 렌탈 전문 \| 기업행사·팝업스토어 | 포토부스 대여 \| 기업행사·팝업스토어 전국 출장 설치 |
| 사이트맵 URL | 약 200 | 187 | 775 (B2B) |
| 사례 수·갱신 | 82건 | 173건, 어제 갱신 | 36건 + 가이드 58편 |
| 가이드형 콘텐츠 | 블로그 7편 | brunch 칼럼 | event-ideas 58편(시즌·업종별) |
| 구조화 데이터 | Org·LocalBusiness·Service·FAQ·Breadcrumb·ItemList | Organization·Service | Org·LocalBusiness·Service·FAQ·Video·SoftwareApplication·Breadcrumb |
| llms.txt | 있음(회사 사실 충실, 사례 3건) | 있음(사례 60건을 날짜·장소와 나열) | 없음(404) |
| 대여 조건 정리 | 흩어져 있음 | 운영 규칙 명시("한 대당 출력물 1종, 화각 무관 동일 견적") | "대여 조건 한눈에 보기" 표 |
| 비교 기준 제시 | 없음 | 업체 선정 칼럼 | "업체 비교 시 확인할 포함 범위" 섹션 |
| 다국어 | /en 2페이지(+클라이언트 번역) | 없음 | 없음 |
| 강점 대비 | **직접 제조·판매·수출, 9종, AI 3종(포토·퍼스널컬러·스킨)** | 콘서트·페스티벌·대학 축제 사례 | AI 필터 결과물, 대기업 레퍼런스 |

**정리**
- 피키픽만의 강점:
  - 제조사라서 맞춤 제작·구매·수출을 다 한다
  - 9종 라인업
  - AI 키오스크 3종
  - 해외(싱가포르·영문) 대응
- 경쟁사보다 약한 곳:
  - 사례를 "최신·구체적"으로 보여 주는 방식
  - AI가 잘라 쓰기 좋은 "조건·절차·비교 기준" 표
  - 시즌·업종 가이드의 양
- 한국어 검색 기술 기반은 피키픽이 가장 단단하다(canonical·사이트맵·스키마 그래프). 차이는 **콘텐츠 양과 구조**에서 난다.

---

## 7. 우선순위

영향도: 매출·리드에 미치는 정도(상·중·하) · 난이도: 작업량과 위험(상·중·하)

| # | 작업 | 영향 | 난이도 | 구분 | 스펙 |
|---|---|---|---|---|---|
| 1 | GTM 트리거를 `generate_lead`·`contact_click`으로 옮기고, All Pages Lead 태그를 끈다. Meta 픽셀은 하나로 정리한다 | 상 | 하 | **Quick win** | `specs/conversion-tracking.md` |
| 2 | Meta 픽셀 중복 제거, 픽셀·GTM 지연 로드, 글꼴 자체 호스팅 | 상(LCP) | 하~중 | **Quick win** | `specs/performance-third-party.md` |
| 3 | 블로그 3편 정리(내리거나 보강), llms.txt 사례 목록 자동 생성 | 중 | 하 | **Quick win** | `specs/geo-page-summaries.md` 일부 |
| 4 | 랜딩 8곳에 GEO 요약 블록(정의·핵심 수치·조건 표·업데이트 날짜) + FAQ 보강 + 사람 저자 | 상 | 중 | 큰 작업 | `specs/geo-page-summaries.md` |
| 5 | 홈 리뉴얼: 사례·로고·절차·CTA 섹션. 기존 컴포넌트 재활용 | 상(전환) | 중 | 큰 작업 | `specs/home-conversion-renewal.md` |
| 6 | 용도별 랜딩(대학 축제·콘서트/페스티벌·송년회) + 비용 가이드 페이지 + 지역 FAQ | 상 | 중 | 큰 작업 | `specs/keyword-landing-pages.md` |
| 7 | i18n 번들을 언어별로 나누고, GSAP를 CSS로 바꾸고, 이미지 반응형 처리 | 중 | 중 | 큰 작업 | `specs/performance-third-party.md` 2단계 |
| 8 | 해외용 `/en/*` 정적 페이지 5~8개 + hreflang(+ 필요 시 `/ja/*`) | 중~상(해외) | 상 | 큰 작업 | `specs/i18n-static-urls-hreflang.md` |
| — | 스마트플레이스 업종·주소, Google 비즈니스 프로필, 후기 수집 | 상 | 하(코드 밖) | 사장님 작업 | 8장 |

**권장 순서**
1. 1·2·3을 이번 주에 한다. 반나절에서 하루 단위 작업이고, 측정이 바로잡혀야 이후 작업의 효과를 잴 수 있다.
2. 4·5를 1월에 한다. 둘 다 랜딩 템플릿을 건드리므로 순서대로 한다.
3. 6을 1~2월 시즌(졸업·입학·봄 축제) 전에 한다.
4. 7·8은 해외 목표가 정해진 뒤 한다.

---

## 8. 코드 밖에서 사장님이 하셔야 할 일

10월 리포트 3장에서 아직 남은 것으로 보이는 항목이다. 운영 사이트에서 확인한 것은 ✔, 확인할 수 없던 것은 ?로 표시했다.

- ✔ **GTM Lead 태그**: 버전 47 그대로다. All Pages Lead를 끄고 트리거를 `generate_lead`로 바꾼다. 절차는 `specs/conversion-tracking.md`에 적었다.
- ✔ **Meta 픽셀 중복**: `1971393370916797`이 두 번 초기화된다. 관리자 → 설정 → 코드 삽입 → Head Meta Tags에서 픽셀 스크립트를 지운다.
- ✔ **블로그 글 3편**: 수익·결제 문구 2편, 본문이 빈 스포티파이 1편. 관리자 글 목록의 "비공개" 버튼으로 내리거나 보강한다.
- ? **네이버 스마트플레이스·카카오맵**: 업종·주소·홈페이지를 바꾼다.
- ? **Google 비즈니스 프로필**: 등록 또는 소유권 확인.
- ? **Search Console·서치어드바이저·Bing**: 사이트맵 제출 상태와 Core Web Vitals(실사용자) 보고서를 확인한다.
- **후기 수집 시작**: 행사가 끝나면 담당자에게 2~3문장 후기와 실명·회사명 공개 동의를 받는다. 홈 리뉴얼(5번)과 사례 페이지에 쓴다.
- **사실 확인**(사이트·AI 답변에 그대로 노출된다)
  - 현대자동차 사례 근거
  - 16,000건·500대 집계 기준
  - 설립 연도
  - `pickypic_outlet` 계정
  - 가격 범위를 공개할지 여부

---

## 부록. 측정 재현

```bash
# 상태 코드
curl -sI https://picky-pic.com/rental/          # 301 → /rental
curl -s  https://picky-pic.com/sitemap-index.xml
# Meta 픽셀 초기화 횟수 (정상: 1)
curl -s https://picky-pic.com/ | grep -o "fbq('init'" | wc -l
# GTM 컨테이너 버전과 태그
curl -s "https://www.googletagmanager.com/gtm.js?id=GTM-KDRFNN4H" | grep -o '"version":"[0-9]*"'
# Lighthouse (모바일)
npx lighthouse https://picky-pic.com/rental --form-factor=mobile --only-categories=performance,seo,accessibility
```

**출처(경쟁사·시장)**
- [캐럿 포토부스 대여](https://carat.im/b2b/ai-photobooth/rental)
- [캐럿 크리스마스 포토존 아이디어](https://carat.im/b2b/ai-photobooth/event-ideas/christmas-photozone)
- [아우라픽](https://aurapic.kr/)
- [아우라픽 llms.txt](https://aurapic.kr/llms.txt)
- [아우라픽 brunch 칼럼](https://brunch.co.kr/@aurapic/39)
- [빌리픽 숨고 프로필](https://soomgo.com/profile/users/16183871)
