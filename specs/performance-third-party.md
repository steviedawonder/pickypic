# 모바일 성능 개선 (외부 스크립트 · 글꼴 · 번들 · 이미지)

> Status: 🔵 implemented — 1단계 (2026-12-16, PR #47) · 2단계 🔵 implemented (2026-12-16) · 2026-12-22 운영 배포 · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 1-4

## 1. Problem
2026-12-16 Lighthouse 모바일 측정에서 주요 페이지 8곳의 성능 점수는 43~51점, LCP는 6.1~10.5초다. Google "좋음" 기준은 2.5초다. CLS는 0으로 해결됐다. 원인은 네 가지다.
1. **렌더링 차단 글꼴**: Google Fonts CSS(Noto Sans KR + Montserrat)가 FCP를 약 1.1초 늦추고, 받는 양은 278KiB다. `/rental`은 LCP 지연의 92%가 렌더링 지연이다(LCP 요소가 텍스트 문단).
2. **외부 스크립트**: Facebook 296KiB(메인 스레드 차단 454ms), GTM·gtag 309KiB(311ms). 포트폴리오는 LCP 이미지가 12~35KiB인데도 내려받는 데 6초가 걸린다(시뮬레이션). 외부 스크립트와 대역폭을 나눠 쓰기 때문이다.
3. **자체 번들**: 모든 페이지가 두 번들을 받는다(`BaseLayout.astro`).
   - i18n: 191KB, gzip 약 58KB. ko·en·jp 사전 850키×3.
   - GSAP: 116KB, gzip 약 45KB.
4. **이미지**: `/rental`의 `rental-*.jpg`는 JPG 원본이다. 랜딩 3곳은 반응형 이미지로 690~850KiB를 줄일 수 있다.

## 2. Scope
**1단계 (이번 작업)**
- **글꼴 자체 호스팅**: Google Fonts `<link>`와 preconnect 2개를 없앤다. npm 패키지 `@fontsource-variable/noto-sans-kr`, `@fontsource-variable/montserrat`의 `wght.css`(가변 굵기, 유니코드 범위별 woff2, `font-display: swap`)를 쓴다.
  - 가변 글꼴의 이름은 `Noto Sans KR Variable`, `Montserrat Variable`이다. 글꼴 이름을 쓰는 곳(`global.css` 테마 변수, 페이지 인라인 `font-family: 'Montserrat'` 6곳, AI 페이지 3곳의 `--f-kr` 대체 목록, 관리자 에디터의 "노토 산스" 옵션 2곳)에서 새 이름을 앞에 붙이고 옛 이름은 뒤에 남긴다.
  - 게시된 블로그 8편과 포트폴리오 82건의 본문에는 인라인 `font-family`가 없다(2026-12-16 확인).
  - preload는 하지 않는다. 한국어는 글자마다 필요한 조각 파일이 달라서 미리 고를 파일이 없다. 같은 도메인에서 받으므로 외부 연결 2개가 사라지는 것만으로 효과가 있다.
- **사이트 픽셀 지연 로드**: BaseLayout의 Meta 픽셀(관리자 Meta Pixel ID 칸), Kakao 픽셀, 네이버 분석 블록을 바꾼다.
  - `fbq` 대기열·`init`·`PageView`는 지금처럼 바로 쌓는다. 이벤트는 잃지 않는다.
  - 라이브러리(`fbevents.js`, `kp.js`, `wcslog.js`)는 페이지 `load` 뒤 유휴 시간이나 첫 상호작용(pointerdown·keydown·scroll·touchstart) 중 먼저 오는 때에 불러온다.
  - GTM이 이미 `fbevents.js`를 넣었으면 다시 넣지 않는다.
  - GTM 안의 픽셀(`1403…`)은 `specs/conversion-tracking.md` 9장 D-2(Window 로드됨)로 늦춘다.
- **Meta 픽셀 중복 제거**: 관리자 Head Meta Tags 칸 정리(사장님 작업, 트래킹 스펙 2장 3번).

**2단계 (🔵 implemented, 2026-12-16 사장님 진행 요청)**
- **번역 사전 언어별 분리** (`src/i18n/`)
  - `translations.ts`를 `locales/ko.ts`·`en.ts`·`jp.ts`로 나눈다. `translations.ts`는 세 파일을 합쳐 지금과 같은 `translations`·`t`를 내보낸다. 서버 쪽(`serverT`, `skincode.astro`)은 바뀌지 않는다.
  - 브라우저 스크립트(`i18n.ts`)는 고른 언어의 사전만 동적 `import()`로 받는다. 한국어 방문자는 사전을 받지 않는다. 서버 HTML이 이미 한국어이기 때문이다.
  - 한국어로 되돌릴 때는 처음 번역하기 직전의 원래 내용(글자, placeholder, aria-label)을 기억해 두었다가 되살린다. 그래서 ko 사전 자체가 브라우저에 필요 없다.
  - en·jp 사전에 없는 키는 원래 한국어를 둔다. 지금도 ko 사전으로 대신 보여 주므로 동작이 같다.
  - **ko 사전과 서버 HTML이 다른 곳을 먼저 맞춘다.** 지금은 브라우저가 ko 사전으로 덮어쓰므로 방문자는 사전 문구를 본다. 바꾼 뒤에는 HTML 문구가 보이므로, 보이는 문구가 그대로 남도록 HTML을 사전 문구로 고친다. 2026-12-16 빌드를 비교한 결과 7곳이다.
    - `corporate.booths.title`, `corporate.cta.title`, `corporate.process.title`
    - `popup.cta.rental`, `popup.cta.title`, `popup.partners.title`
    - `retro.cta.products`
    - 띄어쓰기 1곳(`collab.form_desc` "맞춰작성")
  - 예외 1곳: `/rental` 설치 장소 placeholder. HTML의 "EX) 더현대서울 00층 등"은 2026-04-16 폼 개선 때 새로 넣은 문구인데, 사전의 옛 문구("설치 장소 주소를 입력해주세요")에 가려 한 번도 보이지 않았다. HTML 쪽을 살리고 ko 사전을 그에 맞춘다.
  - `/rental` 폼에서 사전에 없는 17개 키(방문 경로 선택지, "미정" 안내 문구, 일정 placeholder 2개)에 en·jp 번역을 넣는다. 지금은 EN·JP로 바꿔도 한국어로 남는다. → 2026-12-22 폼 개편으로 `rental.form.*`가 대신하며, 쓰지 않게 된 15개를 지웠다.
- **GSAP 제거**: `BaseLayout`의 GSAP + ScrollTrigger를 IntersectionObserver와 CSS transition으로 바꾸고 `gsap` 패키지를 뺀다.
  - 클래스(`gs-fade-up` 등 6종), 대상(첫 화면 아래 요소만), 시작 지점(요소 위쪽이 화면 85%에 닿을 때, 한 번만), 이동 거리·시간·감속 곡선은 지금과 같게 둔다.
  - `prefers-reduced-motion: reduce`이면 애니메이션 없이 바로 보인다.
- **이미지**
  - 랜딩 3곳(`/photobooth-rental`, `/popup-photobooth`, `/corporate-event`)과 `/en`의 제품 사진, 그리고 제품 팝업의 사진은 이미 만들어 둔 `public/images/products/web/*-photo.webp`(높이 960px)를 쓴다. 작은 원본만 있는 모델은 그대로 둔다.
  - `/rental` 제품 카드의 `rental-*.jpg`는 `scripts/build-web-images.mjs`로 `public/images/rental/web/rental-N-{360,600}.webp`를 만들고 `srcset`·`sizes`로 쓴다. → 2026-12-22 폼 개편(PR #51)으로 이 카드가 없어져 파생 이미지와 생성 코드를 지웠다. 새 폼의 글꼴(Gloock)도 자체 호스팅한다.
  - 원본 JPG는 이미지 사이트맵·`/en/singapore-photobooth`·OG가 가리키므로 지우지 않는다.
- **AI 페이지 전용 글꼴 자체 호스팅**: 4곳의 Google Fonts `<link>`와 preconnect를 지운다.
  - Archivo(너비 112%, 굵기 800)는 `@fontsource-variable/archivo`의 가변 글꼴 파일을 쓴다. `src/styles/ai-fonts.css`에서 이름을 `Archivo` 그대로 두고 굵기 800·너비 112%로 고정한 `@font-face`를 직접 선언한다. Google은 이 한 가지 모양만 보냈기 때문에, 다른 굵기를 요청한 곳(`.arrow`, FAQ `+` 등)도 이 모양으로 보였다. 값을 고정해야 지금처럼 보인다. 라틴 파일이 90KB로 Google 파일(37KB)보다 크지만, 렌더링을 막지 않는 늦은 로드라서 받아들인다.
  - Gothic A1(400·500·700·800·900)은 `@fontsource/gothic-a1`의 굵기별 CSS로 바꾼다. 글꼴 이름은 같다.

**결정 사항 (2026-12-16)**
- 픽셀 지연 로드에 동의함. 바로 이탈한 방문자가 리타기팅 모수에서 조금 빠질 수 있는 것은 감수한다.
- 글꼴 디자인은 바꾸지 않는다(같은 Noto Sans KR·Montserrat).
- 포트폴리오 첫 썸네일 `loading="eager"`·`fetchpriority="high"`는 이미 있다(`portfolio/index.astro:162-163`). 범위에서 뺀다.

**Out of scope**
- 디자인 변경, GTM 태그 자체를 줄이는 일, Sanity 이미지 파이프라인 교체

## 3. User scenarios
- **모바일 방문자(4G)**: `/rental`을 열면 제목과 설명이 지금보다 빨리 보이고, 폼을 바로 입력할 수 있다.
- **광고 운영자**: 픽셀 PageView와 Lead가 지금처럼 기록된다.

## 4. Acceptance criteria
**1단계**
- [x] AC-1: 빌드된 HTML에 `fonts.googleapis.com`, `fonts.gstatic.com` 참조가 없다. 글꼴 woff2는 같은 도메인(`/_astro/`)에서 온다.
- [x] AC-2: 한국어·영문·일문(JP 선택 시) 본문, Montserrat 숫자(기업행사 수치 등)가 작업 전과 같은 글꼴로 보인다.
- [x] AC-3: 관리자 Meta Pixel ID가 설정돼 있으면 페이지 로드 직후 `fbevents.js` 요청이 없고, `load` 뒤 유휴 시간이나 첫 상호작용 뒤에 1번 요청된다. 그 뒤 `PageView`가 전송된다(`facebook.com/tr` 요청).
- [x] AC-4: GTM이 먼저 `fbevents.js`를 넣은 경우 사이트 코드가 같은 스크립트를 또 넣지 않는다.
- [x] AC-5: 같은 조건(로컬 정적 서버, Lighthouse 12 모바일, 3회 중앙값)에서 `/`, `/rental`, `/photobooth-rental`, `/popup-photobooth`의 FCP와 LCP가 작업 전보다 줄어든다.
- [x] AC-6: CLS가 0.1을 넘는 페이지가 없다.
- [x] AC-7: `npm run build`가 성공한다.
- [x] AC-8: (배포 후) 운영 Lighthouse 모바일 3회 중앙값을 다시 재서 8장에 기록한다. 목표는 텍스트 LCP 페이지 4곳의 성능 점수 +10 이상이다.

**2단계**
- [x] AC-9: ko 방문자가 홈에서 받는 자체 JS가 작업 전보다 100KB(gzip) 이상 줄어든다. 번역 사전 약 58KB, GSAP 약 45KB가 대상이다.
- [x] AC-10: JP·EN 전환 후 본문·메뉴·푸터에 한글이 남지 않는다(고유명사 제외).
- [x] AC-11: 스크롤 애니메이션이 있던 섹션이 첫 화면 밖에서 한 번 나타난다. `prefers-reduced-motion`이면 애니메이션 없이 보인다.
- [ ] AC-12: 1단계와 같은 조건(로컬, 3회 중앙값)에서 4개 페이지의 성능 점수가 1단계 뒤보다 오른다. "8개 페이지 70점 이상"은 GTM 작업(트래킹 스펙 9장) 뒤 운영 측정으로 판단한다. GTM·Facebook이 남아 있는 한 로컬에서는 닿기 어렵다.
- [x] AC-13: 한국어 화면의 문구가 작업 전과 같다. 위 7곳과 placeholder 1곳 외에는 빌드 HTML과 ko 사전이 같다(비교 스크립트로 확인).
- [x] AC-14: `/rental` 제품 카드와 랜딩 3곳 제품 사진의 이미지 전송량이 줄고, 화면 비율·크기는 같다.
- [x] AC-15: AI 페이지 4곳 HTML에 `fonts.googleapis.com` 참조가 없고, Archivo(넓은 폭)와 Gothic A1이 같은 모양으로 보인다.

## 5. Non-functional requirements
- **측정**: 작업 전후를 같은 PC·같은 명령으로 3회씩 측정한다. 배포 4주 뒤 Search Console CWV(실사용자)를 확인한다.
- **라이선스**: Noto Sans KR·Montserrat는 SIL OFL이라 자체 호스팅이 가능하다.
- **호환성**: Safari iOS 15 이상, 삼성 인터넷. `requestIdleCallback`이 없으면 `setTimeout`으로 대신한다.

## 6. Open questions
- [x] 픽셀 지연 → 동의
- [x] 글꼴 교체 → 하지 않음(같은 글꼴 자체 호스팅)

## 7. Test plan
- AC-1: `dist`·`.vercel/output/static` HTML에서 `fonts.g` 검색
- AC-2: 로컬에서 ko/en/jp와 기업행사 수치 섹션을 스크린샷으로 작업 전후 비교하고, `document.fonts`에서 로드된 글꼴 이름을 확인한다.
- AC-3, 4: 관리자 Meta Pixel ID가 들어간 상태로 빌드한 로컬 페이지에서 네트워크 요청 순서를 확인한다.
- AC-5, 6: 작업 전·후 빌드를 같은 로컬 정적 서버로 띄우고 Lighthouse 모바일 3회씩 측정한다.
- AC-7: 빌드
- 회귀: 언어 전환, 렌탈 폼, 홈 히어로 슬라이더, 관리자 블로그 에디터 글꼴 목록
- AC-9: 홈을 ko로 열었을 때 받는 `/_astro/*.js` 합계(gzip)를 작업 전후로 비교한다.
- AC-10: 주요 페이지에서 JP·EN으로 바꾼 뒤 `[data-i18n]` 글자에 한글이 남는지 스크립트로 센다. 다시 KO로 돌렸을 때 처음 HTML과 같은지도 확인한다.
- AC-11: 홈·랜딩에서 스크롤 시 나타나는지 보고, reduced-motion 에뮬레이션에서 바로 보이는지 확인한다.
- AC-13: 빌드 HTML과 ko 사전 비교 스크립트(줄바꿈 태그 무시)

## 8. Implementation notes / 측정 기록
- Key files: `src/layouts/BaseLayout.astro`(Fontsource import, Google Fonts 링크 제거, `__afterIdle`/`__loadScript`, Meta·Kakao·네이버 지연 로드), `src/styles/global.css`(`--font-sans`, `--font-display`), 인라인 `Montserrat` 6곳(`corporate-event`, `photobooth-rental`, `popup-photobooth`, `rental`), AI 페이지 4곳 `--f-kr`, 관리자 에디터 글꼴 옵션 2곳, `package.json`(`@fontsource-variable/noto-sans-kr` 5.3.2, `@fontsource-variable/montserrat` 5.3.1)
- AI 페이지 4곳(`/ai-photobooth`, `/ai-photobooth/gallery`, `/ai-personal-color`, `/skincode`)은 페이지 전용 디자인 글꼴(Archivo, Gothic A1)을 Google Fonts에서 계속 받는다. BaseLayout에서 preconnect를 지웠으므로 이 4곳에만 preconnect를 남겼다. 이 글꼴의 자체 호스팅은 2단계로 넘긴다.
- AC-1은 "BaseLayout 공통 글꼴" 기준으로 통과(위 4곳 제외).
- Rollback: 커밋을 되돌리면 된다. 데이터·환경변수 변경 없음.

**측정 (2026-12-16, 로컬 정적 서버, Lighthouse 12 모바일, 3회 중앙값, 작업 전·후 빌드를 번갈아 측정)**

| 페이지 | 성능 | FCP | LCP | TBT | Google Fonts 전송 |
|---|---|---|---|---|---|
| `/` | 51 → 55 | 4.88 → 3.96s | 6.93 → 5.89s | 528 → 498ms | 226 → 0KiB |
| `/rental` | 48 → 56 | 4.63 → 3.62s | 8.98 → 8.69s | 622 → 471ms | 278 → 0KiB |
| `/photobooth-rental` | 49 → 49 | 5.44 → 4.41s | 9.03 → 7.43s | 478 → 628ms | 278 → 0KiB |
| `/popup-photobooth` | 44 → 51 | 5.83 → 4.61s | 9.02 → 6.92s | 630 → 558ms | 321 → 0KiB |

- CLS는 전후 모두 0. TBT는 회차마다 ±150ms 흔들려서 차이를 판단하기 어렵다.
- Facebook 전송량(297KiB)은 그대로다. GTM 안의 픽셀 태그(`1403…`)가 `gtm.js` 시점에 `fbevents.js`를 넣기 때문이다. 트래킹 스펙 9장 D-2(Window 로드됨)를 적용하면 줄어든다.
- 브라우저 확인:
  - GTM을 뺀 테스트 사본: `fbevents.js`가 load(196ms) 뒤 유휴 시간(383ms)에 1번 요청, PageView 1번 (AC-3)
  - GTM이 있을 때: GTM이 넣은 `fbevents.js` 1개만 있음 (AC-4)
  - `document.fonts`: `Noto Sans KR Variable`·`Montserrat Variable` 로드
  - 기업행사 수치는 Montserrat로 표시됨
  - JP 전환 시 1024px 메뉴 높이가 작업 전과 같음 (AC-2)

**2단계 측정 (2026-12-16, 같은 조건, 1단계 뒤 빌드 → 2단계 빌드를 번갈아 3회씩)**

| 페이지 | 성능 | FCP | LCP | TBT | 전체 전송량 |
|---|---|---|---|---|---|
| `/` | 53 → 57 | 3.98 → 3.61s | 7.90 → 7.07s | 508 → 457ms | 1169 → 1070KiB |
| `/rental` | 52 → 54 | 3.57 → 3.34s | 8.93 → 7.27s | 605 → 562ms | 1618 → 1108KiB |
| `/photobooth-rental` | 56 → 57 | 4.49 → 3.97s | 7.31 → 5.02s | 396 → 492ms | 2098 → 1246KiB |
| `/popup-photobooth` | 51 → 47 | 4.63 → 4.33s | 7.22 → 7.39s | 483 → 817ms | 2126 → 1274KiB |

- AC-9: ko 방문자가 홈에서 받는 자체 JS(정적 import 포함)가 100.2KB → 2.1KB(gzip). `/rental`은 105.7 → 7.0KB. en·jp 사전은 고를 때만 받는다(gzip 17.7KB·19.8KB).
- AC-10: 14개 페이지를 JP·EN으로 열었을 때 `[data-i18n]` 글자와 placeholder에 한글이 0곳. 처음에는 jp 사전 `rental_page.intro.p2`에 한국어 구절이 섞여 있어 1곳이 나왔고, 이를 고쳤다. KO로 되돌리면 84개 요소가 처음 HTML과 같다.
- AC-11: headless Chrome(390px)에서 숨겨지는 요소 수가 GSAP 때와 같다(팝업 21, 기업행사 22, 렌탈 17, 회사소개 1). 끝까지 스크롤하면 모두 나타난다. `prefers-reduced-motion: reduce`에서는 처음부터 0개가 숨겨진다.
- AC-12: 미달. 4곳 중 3곳은 올랐지만 `/popup-photobooth`는 51 → 47이다. 이 페이지에서 사이트 자체 스크립트의 CPU 시간(146~223ms)은 사라졌다. 남은 TBT는 모두 GTM·Facebook(`signals/config` 2개, `gtag`, `gtm.js`, `fbevents.js`)이고, 회차마다 크게 흔들린다(1단계 빌드도 463~739ms). GTM 작업(트래킹 스펙 9장 D-2) 뒤 운영 측정으로 다시 본다.
- AC-13: 빌드 HTML의 ko 글자 4,298곳을 작업 전에 보이던 글자(ko 사전 적용 결과)와 비교했다. 바뀐 곳은 의도한 `/rental` 설치 장소 placeholder 1곳뿐이다. `/photobooth-purchase` 첫 설명의 굵은 글씨(`<strong>`)는 ko 사전이 평문으로 덮어써서 지금까지 보이지 않았는데, 이제 HTML대로 보인다.
- AC-14: 이미지 전송량(headless Chrome, 첫 화면 + 지연 로드 포함): `/rental` 336 → 61KB, `/photobooth-rental` 1004 → 250KB, `/popup-photobooth` 987 → 233KB(1280px), `/corporate-event` 941 → 187KB(1280px). 이미지 박스 크기는 390px·1280px 모두 같다.
- AC-15: AI 페이지 4곳의 글꼴 요청이 모두 같은 도메인이다. 같은 글자를 Archivo·Gothic A1로 그렸을 때 폭이 작업 전과 같다(411.9 → 412px, 365.5px, 386.6px).
- `src/utils/animations.ts`는 GSAP용 설정만 남은 파일이고, 이를 가져다 쓰는 곳이 없다(작업 전부터). 지우지 않고 남겨 둔다.
- Rollback: 커밋을 되돌리면 된다. 데이터·환경변수 변경 없음.

**운영 측정 (2026-12-22, PR #47·#51 배포 뒤, picky-pic.com, Lighthouse 12 모바일, 3회 중앙값)**

"전"은 `docs/marketing-audit-2026-12.md` 1-4의 2026-12-16 운영 측정값이다. 1회만 잰 값이라 차이는 대략으로 본다. "후"는 테스트 방문이 집계되지 않게 GA4·Meta 전송 요청만 막고 쟀다. 스크립트는 그대로 받았다.

| 페이지 | 성능 | FCP | LCP | TBT | 전체 전송량 |
|---|---|---|---|---|---|
| `/` | 48 → 64 | 4.2 → 3.3s | 6.4 → 5.1s | 810 → 354ms | 1168 → 1070KiB |
| `/rental` | 50 → 71 | 4.6 → 3.6s | 8.1 → 4.1s | 550 → 312ms | 1615 → 1206KiB |
| `/photobooth-rental` | 46 → 72 | 5.6 → 3.6s | 7.6 → 4.1s | 620 → 316ms | 2096 → 1246KiB |
| `/popup-photobooth` | 43 → 67 | 6.0 → 4.0s | 7.6 → 4.8s | 740 → 303ms | 2123 → 1274KiB |
| `/corporate-event` | 49 → 80 | 4.7 → 2.7s | 6.6 → 3.2s | 640 → 348ms | 1907 → 1202KiB |
| `/portfolio` | 51 → 59 | 2.0 → 2.7s | 10.5 → 7.9s | 950 → 489ms | 1562 → 1238KiB |
| `/blog` | 46 → 66 | 5.4 → 3.3s | 7.2 → 5.8s | 640 → 262ms | 1334 → 1235KiB |
| `/en` | 48 → 94 | 3.8 → 1.5s | 6.1 → 1.7s | 900 → 279ms | 2005 → 1352KiB |

- CLS는 모두 0이다.
- AC-8: 통과. 텍스트 LCP 4곳(`/rental`, `/photobooth-rental`, `/popup-photobooth`, `/corporate-event`)이 21~31점 올랐다.
- AC-12: "8개 페이지 70점 이상"은 미달이다. 4곳(`/rental`, `/photobooth-rental`, `/corporate-event`, `/en`)만 넘었다. 로컬 재측정은 하지 않았다.
- LCP "좋음"(2.5초 이하)은 `/en` 한 곳뿐이다. `/portfolio`가 7.9초로 가장 느리고 LCP 요소는 첫 Sanity 썸네일이다.
- 남은 차단 시간은 대부분 외부 스크립트다. Facebook 303KiB·약 250~560ms, GTM·gtag 304KiB·약 115~140ms.
- `/rental`은 폼 개편(PR #51)도 함께 반영된 값이라 성능 작업만의 효과가 아니다.
- 회차 차이가 큰 곳: `/photobooth-rental` 70/83/72, `/corporate-event` 80/80/64.
