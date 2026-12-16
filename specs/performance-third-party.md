# 모바일 성능 개선 (외부 스크립트 · 글꼴 · 번들 · 이미지)

> Status: 🔵 implemented — 1단계 (2026-12-16, 배포 전) · 2단계는 🟡 draft · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 1-4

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

**2단계 (다음 작업, 🟡 draft)**
- i18n 사전을 언어별로 나눈다. ko 방문자는 사전을 받지 않는다. 먼저 ko 사전과 서버 HTML이 다른 약 15곳(10월 리포트)을 맞춘다.
- GSAP를 CSS 전환 + IntersectionObserver로 바꾼다.
- `/rental` `rental-*.jpg`와 랜딩 3곳의 큰 이미지를 표시 크기 WebP + `srcset`으로 바꾼다.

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
- [ ] AC-8: (배포 후) 운영 Lighthouse 모바일 3회 중앙값을 다시 재서 8장에 기록한다. 목표는 텍스트 LCP 페이지 4곳의 성능 점수 +10 이상이다.

**2단계 (다음 작업)**
- [ ] AC-9: ko 방문자의 홈 JS 전송량이 작업 전보다 100KB(gzip) 이상 줄어든다.
- [ ] AC-10: JP·EN 전환 후 본문·메뉴·푸터에 한글이 남지 않는다(고유명사 제외).
- [ ] AC-11: 스크롤 애니메이션이 있던 섹션이 첫 화면 밖에서 한 번 나타난다. `prefers-reduced-motion`이면 애니메이션 없이 보인다.
- [ ] AC-12: 8개 페이지 모바일 성능 점수가 모두 70 이상이다.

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
