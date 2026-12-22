# PICKYPIC 웹사이트 섹션 지도 (기능·개발 카테고리별)

작성일: 2026-12-17 · 기준: `claude/intelligent-jackson-242356` 브랜치

이 문서는 사이트를 기능과 개발 영역별로 12개 섹션으로 나눈다. 섹션마다 파일, 관리자 메뉴, Sanity 데이터, 관련 스펙, 주의할 점을 적었다. 작업을 나누거나 리뉴얼 범위를 정할 때 기준으로 쓴다.

## 한눈에 보기

| # | 섹션 | 주요 위치 | 관리자 메뉴 |
|---|---|---|---|
| 1 | 공통 레이아웃·디자인 | `layouts/`, `components/common/`, `styles/` | Footer 정보, 사이트 설정(코드 삽입) |
| 2 | 제품·서비스 소개 페이지 | `pages/` 국문 랜딩, `components/home·products·about` | 배너, 팝업, 다운로드 파일 |
| 3 | AI 서비스 | `pages/ai-*`, `skincode`, `styles/ai-fonts.css` | AI 스타일 |
| 4 | 콘텐츠(포트폴리오·블로그·고객지원) | `pages/portfolio·blog·support` | 포트폴리오, 글 관리, 카테고리, FAQ |
| 5 | 리드 수집(문의 폼) | `rental`, `collaboration`, `en/index`, `api/sanity` | 문의 관리, 협업신청 관리 |
| 6 | 다국어·해외 | `i18n/`, `pages/en/`, `shop` | (없음) |
| 7 | SEO·GEO | `components/seo/`, `data/structuredData.ts`, 사이트맵, `vercel.json` | 사이트 설정(기본 설정) |
| 8 | 트래킹·분석 | `BaseLayout.astro` 태그 블록, GTM | 사이트 설정(외부 서비스) |
| 9 | CMS·데이터 | `sanity/`, `data/*.ts` | (전체) |
| 10 | 관리자 패널 | `pages/admin.astro`, `components/admin/` | (전체) |
| 11 | 성능·빌드·운영 스크립트 | `scripts/`, `astro.config.mjs`, `public/` | (없음) |
| 12 | 보안·개인정보 | `api/auth.ts`, `PasswordGate.tsx`, `api/sanity.ts` | 사이트 설정(보안, 점검 모드) |

---

## 1. 공통 레이아웃·디자인
모든 페이지가 공유하는 뼈대와 시각 요소.

- **파일**
  - `src/layouts/BaseLayout.astro`: head 메타, OG, 글꼴 preload, 트래킹 태그, i18n 로더, 스크롤 등장 효과. 트래킹 부분은 8번 섹션에서 다룬다.
  - `src/components/common/`: `Navbar`, `Footer`, `FloatingContactButton`, `Button`, `SectionHeading`, `TextHero`, `NotFoundPage`
  - `src/styles/global.css`(Tailwind v4)
  - `src/data/navigation.ts`(메뉴)
- **관리자**: Footer 정보(siteSettings), 사이트 설정 → 코드 삽입(HEAD/BODY 스크립트, CSS)
- **현황·주의**
  - 메뉴는 회사소개, 제품소개, 렌탈문의, 포트폴리오, 고객지원, AI 3종이다. **블로그는 메뉴에서 임시로 숨겨 두었다.**
  - 스크롤 등장 효과는 GSAP를 빼고 `gs-*` 클래스와 IntersectionObserver로 바꿨다(PR #47). `src/utils/animations.ts`는 지금 아무 데서도 쓰지 않는다.
  - EN·JP에서 데스크톱 메뉴가 한 줄을 유지해야 한다(`specs/en-ja-nav-one-line.md`).

## 2. 제품·서비스 소개 페이지
국내 고객에게 제품과 서비스를 소개하는 정적 랜딩 페이지. 매출로 이어지는 핵심 영역이다.

| 페이지 | 파일 | 비고 |
|---|---|---|
| 홈 | `index.astro` + `components/home/*` | Hero(Sanity 배너), 제품 카테고리, Why, 고객사 로고, CTA, 팝업 |
| 회사소개 | `about.astro` + `components/about/*` | 연혁, 회사 정보 |
| 제품소개 | `products/index.astro` + `components/products/*` | 다운로드 파일·FAQ는 Sanity에서 가져온다 |
| 포토부스 렌탈 | `photobooth-rental.astro` | 키워드 랜딩 |
| 포토부스 구매 | `photobooth-purchase.astro` | |
| 포토부스 창업 | `photobooth-startup.astro` | |
| 팝업 포토부스 | `popup-photobooth.astro` | |
| 기업행사 | `corporate-event.astro` | |
| 레트로 포토부스 | `retro-photobooth.astro` | |

- **데이터**: `data/products.ts`, `data/company.ts`(폴백), Sanity `banner`·`popupBanner`·`downloadFile`·`faqItem`
- **관리자**: 배너 관리, 팝업 관리, 다운로드 파일, FAQ 관리
- **스펙**: `home-conversion-renewal.md`, `keyword-landing-pages.md`, `geo-page-summaries.md`
- **주의**
  - 팝업 포토부스 페이지는 모바일 TBT가 높다. 원인은 GTM과 Meta 스크립트다(`performance-third-party.md` AC-12).
  - 제품 사진은 `public/images/products/web/`의 WebP 파생본을 쓴다.

## 3. AI 서비스
행사용 AI 촬영 상품을 소개하는 페이지. 별도 글꼴과 디자인을 쓴다.

- **파일**
  - 페이지: `ai-photobooth.astro`, `ai-photobooth/gallery.astro`(AI 스타일 갤러리), `ai-personal-color.astro`, `skincode.astro`
  - 글꼴: `src/styles/ai-fonts.css`(Archivo와 Gothic A1 자체 호스팅)
  - 데이터: `data/aiStyles.ts`(폴백)
- **데이터·관리자**: Sanity `aiStyle` ↔ AI 스타일 관리
- **스펙**: `ai-style-gallery.md`, `ai-personal-color.md`, `skincode.md`
- **주의**: 렌탈 문의 폼에도 AI 촬영과 AI 스타일 선택 항목이 있어 5번 섹션과 연결된다.

## 4. 콘텐츠: 포트폴리오, 블로그, 고객지원
꾸준히 쌓이는 콘텐츠. SEO 유입의 주력이다.

- **포트폴리오**
  - 파일: `portfolio/index.astro`, `portfolio/[slug].astro`(Sanity), `portfolio/[id].astro`(정적 `data/portfolio.ts`), `components/portfolio/PortfolioGrid`
  - **경로가 두 개다.** Sanity 기반 `/portfolio/<slug>`와 예전 정적 데이터 기반 `/portfolio/<id>`가 함께 있다. 리뉴얼할 때 하나로 합칠지 정해야 한다.
  - 관리자: 포트폴리오(`PortfolioManager`, `PortfolioEditor`). 저장하면 IndexNow와 Naver 색인을 요청한다.
- **블로그**
  - 파일: `blog/index.astro`, `blog/[slug].astro`, `blog/rss.xml.ts`, `components/blog/BlogCard`, `utils/postBody.ts`
  - 관리자: 글 관리. 새 글과 수정 화면 모두 `NaverBlogEditor`를 쓴다. 예전 `BlogEditor`(+`RichTextEditor`)는 `AdminApp.tsx`에서 import만 하고 화면에는 연결돼 있지 않다. 카테고리 관리도 여기에 속한다.
  - 메뉴에서는 숨겨 두었다. `blogAuthor` 스키마는 화면에서 쓰지 않는다.
- **고객지원**
  - 파일: `support/index.astro`, `support/[slug].astro`. 데이터는 정적 `data/support.ts`다.
  - FAQ는 Sanity `faqItem`을 쓰고 제품소개·렌탈 페이지에 나온다.

## 5. 리드 수집(문의 폼과 전환)
매출 직결 영역. 폼, 메일 발송, 저장, 전환 이벤트로 이루어진다.

| 폼 | 페이지 | 발송 | 저장 | `form_id` |
|---|---|---|---|---|
| 국내 렌탈 문의 | `/rental` | EmailJS `template_zyud66s` | `/api/sanity` submitInquiry → `inquiry` | `rental_inquiry` |
| 협업 신청 | `/collaboration` | EmailJS `template_1tlcr18` | `/api/sanity` → 협업 문서 | `collaboration_inquiry` |
| 해외 견적 | `/en` | EmailJS(해외 수신함) | `/api/sanity` | `overseas_quote` |

- **그 밖의 진입점**
  - 전화·카카오·메일 링크와 `FloatingContactButton`: `BaseLayout.astro`가 링크 클릭을 한곳에서 감지해 `contact_click` 이벤트를 보낸다.
  - 각 페이지 CTA: `cta_click` 이벤트를 보낸다.
- **관리자**: 문의 관리(`InquiryManager`), 협업신청 관리(`CollaborationManager`), 사이트 설정 → 이메일 설정
- **스펙**: `conversion-tracking.md`
- **주의**
  - 고객정보 문서는 반드시 `private.<uuid>` ID로 저장한다(CLAUDE.md 규칙 6).
  - 전환 이벤트 `generate_lead`는 메일 발송이 성공한 뒤에 보낸다. Sanity 저장이 실패하면 `form_error`(sanity_save)를 보낸다.
  - 렌탈 폼(`rental.astro`, 538줄)은 2026-12-22에 카드 선택 방식으로 개편됐다. 스펙은 `specs/rental-form-redesign.md`.

## 6. 다국어·해외
- **파일**
  - 번역 엔진: `src/i18n/i18n.ts`(클라이언트 전환), `serverT.ts`, `translations.ts`, `locales/{ko,en,jp}.ts`(키 약 870개)
  - 해외 페이지: `pages/en/index.astro`(해외 견적), `pages/en/singapore-photobooth.astro`, `components/en/*`
  - 기타: `data/i18nPairs.ts`, `data/enProductNames.ts`, `shop.astro`(pickyglobal 쇼핑몰 iframe, EN 메뉴 전용)
- **방식**
  - 국문은 서버가 만든 HTML 그대로다.
  - EN·JP는 언어를 바꿀 때 번역 사전을 동적으로 불러와 화면 글자를 바꾼다.
  - 그래서 EN·JP 주소가 따로 없다. 검색엔진이 영어·일본어 페이지를 따로 색인할 수 없다.
- **스펙**: `i18n-static-urls-hreflang.md`(언어별 정적 URL 계획), `en-page-campaign-update.md`, `en-shop-menu.md`
- **주의**: pickyglobal.com과는 연결하지 않는다. EN SHOP 메뉴만 예외다(CLAUDE.md 규칙 5).

## 7. SEO·GEO
- **파일**
  - 구조화 데이터: `data/structuredData.ts`(`pageUrl()`, 조직·서비스 스키마), `components/seo/{BreadcrumbSchema,FAQSchema,ServiceSchema}`
  - 사이트맵: `sitemap-blog.xml.ts`, `sitemap-portfolio.xml.ts`, `image-sitemap.xml.ts`, `astro.config.mjs`(기본 사이트맵)
  - 리다이렉트·헤더: `vercel.json`(리다이렉트 33개, 헤더 6개, 끝 슬래시 301)
  - 색인 요청: `api/indexnow.ts`, `api/naver-indexing.ts`, `api/google-indexing.ts`(발행 흐름에서는 호출하지 않음)
  - 관리자 SEO 도구: `admin/shared/SeoComponents.tsx`, `seoScoring.ts`, `NaverSeoSidebar.tsx`, `sanity/components/SeoInspector.tsx`
- **규칙**: canonical, 사이트맵, 내부 링크 모두 끝 슬래시를 붙이지 않는다(루트 제외).
- **스펙·문서**: `geo-page-summaries.md`, `keyword-landing-pages.md`, `docs/seo-audit-2026-10.md`, `docs/marketing-audit-2026-12.md`

## 8. 트래킹·분석
- **사이트 쪽**
  - `BaseLayout.astro`: GTM(관리자 값이 우선, 기본값 `GTM-PC5GCGQD`), GA4(GTM이 없을 때만), Meta 픽셀(브라우저가 한가할 때 로드), Search Console·네이버 인증 메타
  - 각 폼과 CTA의 `dataLayer.push`(5번 섹션)
- **외부 설정**
  - GTM `GTM-PC5GCGQD`: 계정 pickypic photobooth. 마케팅 메일도 관리자다.
  - GA4: 계정 피키글로벌, 스트림 "피키픽홈페이지", 맞춤 측정기준 `form_id`
- **관리자**: 사이트 설정 → 외부 서비스
- **스펙**: `conversion-tracking.md` 9·10장(이전 기록, 마케팅팀 합의)
- **남은 일**
  - GA4에서 `generate_lead` 주요 이벤트를 지정한다(2026-12-17 알림 예약).
  - 마케팅팀이 Meta Lead를 렌탈과 해외로 나누는 작업을 한다.

## 9. CMS·데이터
- **Sanity**
  - `sanity.config.ts`, `src/sanity/client.ts`(쿼리 모음), `schemas/`(13종), `structure.ts`
  - 프로젝트 `7b9lcco4` / 데이터셋 `production`(Public)
- **정적 폴백 데이터**: `src/data/*.ts`(company, products, portfolio, support, aiStyles 등)
- **반영 방식**: SSG다. 관리자에서 저장하면 `triggerRebuild()`가 Vercel 배포 훅을 호출하고, 재빌드가 끝나야 사이트에 반영된다(약 1분).
- **스키마별 사용처**

| 스키마 | 사이트 사용처 | 관리자 메뉴 |
|---|---|---|
| siteSettings | BaseLayout, Footer | 사이트 설정, Footer 정보 |
| banner | 홈 Hero | 배너 관리 |
| popupBanner | 홈 팝업 | 팝업 관리 |
| downloadFile | 제품소개 | 다운로드 파일 |
| faqItem | 제품소개, 렌탈 | FAQ 관리 |
| aiStyle | AI 갤러리 | AI 스타일 |
| portfolio | 포트폴리오 목록·상세, 사이트맵 | 포트폴리오 |
| blogPost / blogCategory | 블로그, RSS, 사이트맵 | 글 관리, 카테고리 |
| inquiry / collaborationRequest | (화면 없음, 저장만) | 문의 관리, 협업신청 관리 |
| event | **사이트에서 쓰지 않음** | 이벤트 관리 |
| blogAuthor | **사이트에서 쓰지 않음** | (없음) |

## 10. 관리자 패널(/admin)
- **구조**: `admin.astro` → `AdminApp.tsx`(라우터) → `pages/*Manager.tsx`. 공통 부품은 `shared/`, Sanity 호출은 모두 `adminClient.ts`를 거친다.
- **인증**: `PasswordGate.tsx` + `api/auth.ts`(HMAC 토큰, 24시간)
- **메뉴(14)**: 대시보드, 협업신청, 문의, 글, 카테고리, 포트폴리오, AI 스타일, FAQ, 팝업, 배너, 이벤트, 다운로드 파일, Footer 정보, 사이트 설정(6탭)
- **크기**
  - 에디터가 대부분을 차지한다. `NaverRichTextEditor`(1,798줄), `RichTextEditor`(1,453줄), `NaverEditorToolbar`(794줄), `BlogEditor`(628줄), `NaverPublishModal`(618줄)
  - 예전 에디터 `BlogEditor`와 `RichTextEditor`(합계 약 2,000줄)는 import만 남아 있고 화면에는 연결돼 있지 않다. 지워도 될 후보다.
- **체크리스트**: 새 Manager를 만들 때의 순서는 CLAUDE.md "반복 작업 시 체크리스트"를 따른다.

## 11. 성능·빌드·운영 스크립트
- **빌드**: Astro 5 SSG + Vercel 어댑터. `astro.config.mjs`, `package.json`
- **이미지**
  - `scripts/build-web-images.mjs`: 제품·렌탈 WebP 파생본 생성
  - `scripts/build-en-assets.mjs`, `scripts/crop-line-drawings.mjs`
  - `utils/sanityImage.ts`: Sanity 이미지 URL 생성
- **글꼴**: Fontsource 자체 호스팅. Noto Sans KR, Montserrat, Bebas Neue에 AI 페이지 전용 글꼴이 더해진다.
- **일회성·데이터 스크립트**: `migrate-portfolio.ts`, `scrape-portfolio.mjs`, `generate-portfolio-ts.mjs`, `fix-blog-slugs.mjs`, `format-blog-posts.mjs`, `google-site-verify.mjs`
- **스펙**: `performance-third-party.md`(1·2단계 완료. 배포 후 측정 AC-8과 AC-12가 남음)

## 12. 보안·개인정보
- **관리자 인증**: HMAC 토큰. 비밀번호를 바꾸려면 Vercel의 `ADMIN_PASSWORD`를 수정하고 재배포한다.
- **공개 API**: `/api/sanity`는 문의 접수만 인증 없이 허용한다(화이트리스트).
- **개인정보**: 데이터셋이 Public이라 고객정보는 `private.` ID로만 저장하고, siteSettings에 비밀값을 넣지 않는다(CLAUDE.md 규칙 6·7).
- ⚠️ **화면만 있고 동작하지 않는 설정**
  - 관리자 → 보안 설정(IP 허용·차단, 로그인 실패 제한)과 점검 모드는 Sanity에 저장만 된다. 사이트 코드가 이 값을 읽지 않는다.
  - 정적 사이트라 이 기능을 실제로 쓰려면 Vercel 미들웨어나 Edge 설정이 필요하다.
  - 그 전까지는 관리자 화면에 "미적용"이라고 표시하거나 메뉴를 숨기는 편이 안전하다.

---

## 정리하며 발견한 것 (후속 후보)
1. **보안 설정·점검 모드가 동작하지 않는다**(12번). 켜도 아무 일이 일어나지 않아 오해를 부를 수 있다.
2. **이벤트 관리 메뉴가 사이트와 연결돼 있지 않다**(9번). 저장해도 화면에 나오지 않는다.
3. **포트폴리오 상세 경로가 두 개다**(4번). `/portfolio/<id>`(정적)와 `/portfolio/<slug>`(Sanity)가 함께 있다.
4. **쓰지 않는 코드**: `utils/animations.ts`, `sanity/client.ts`의 `blogQueries`·`inquiryQueries`·`eventQueries`, 화면에 연결되지 않은 예전 블로그 에디터 `BlogEditor`·`RichTextEditor`
5. **블로그가 메뉴에서 숨겨져 있다.** 콘텐츠 SEO 전략에 따라 다시 노출할지 정해야 한다.
