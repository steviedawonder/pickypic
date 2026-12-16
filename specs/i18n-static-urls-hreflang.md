# 언어별 정적 주소와 hreflang

> Status: 🟡 draft · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 2장

## 1. Problem
한국어 페이지는 같은 주소에서 JS로 문구를 바꿔 EN/JP를 보여 준다(`src/i18n/i18n.ts`, 사전 850키 × ko/en/jp). 서버 HTML은 항상 한국어다. 그래서 다음 문제가 생긴다.
- 영문·일문 문구가 검색엔진과 AI 답변 엔진에 보이지 않는다. 언어 전환은 클릭이 필요해서 JS를 실행하는 크롤러도 보지 못한다.
- 일본어 주소가 0개다. 일본어 검색이나 일본어 AI 답변에 사이트가 나올 수 없다.
- 영문 주소는 `/en`, `/en/singapore-photobooth` 2개다. hreflang은 `/` ↔ `/en` 한 쌍뿐이다(`src/data/i18nPairs.ts`).
- 2026-12-15 해외 판매(SHOP)를 다시 열었지만, 해외 구매자가 "photo booth rental Korea", "receipt photo booth", "AI photo booth kiosk" 같은 검색어로 들어올 페이지가 없다.

## 2. Scope
**1단계 (권장 범위): 해외 타깃 영문 페이지 5~8개**
- 새 영문 페이지 후보. 최종 목록은 6장 질문의 답으로 정한다.
  - `/en/photo-booth-rental-korea`: 서울·한국 행사 렌탈. 외국계 브랜드·해외 팝업 담당자 대상
  - `/en/photo-booth-for-sale`: 구매·수출(배송, 서류, A/S)
  - `/en/receipt-photo-booth`: 영수증 포토부스 상시 페이지. 끝난 Kickstarter의 수요를 이어받는다
  - `/en/ai-photo-booth`
  - `/en/products`: 9종 사양
  - `/en/about`
- 각 페이지는 한국어 짝 페이지와 `src/data/i18nPairs.ts`에 등록해 hreflang `ko`/`en`/`x-default`를 서로 단다. 짝이 없는 페이지는 지금처럼 canonical만 둔다.
- 문구는 한국어 사전을 직역하지 않는다. `/en` 랜딩처럼 해외 구매자에게 맞게 쓰고, 통화·배송·시간대·연락 채널(이메일·WhatsApp 여부)을 해외 기준으로 적는다.
- 구조화 데이터는 `orgNode('en')`과 `inLanguage: 'en'`을 쓰고, `websiteNode().inLanguage`는 그대로 둔다.
- 한국어 페이지의 EN 버튼(`a[data-en-switch]`)은 짝 페이지가 있으면 그 페이지로 가는 링크가 된다. 짝이 없으면 지금처럼 같은 주소에서 문구만 바꾼다.

**2단계 (선택, 1단계 효과를 보고 결정): 일본어**
- 일본 시장 목표가 확정되면 `/ja/*` 3~5페이지를 같은 방식으로 만들고 hreflang `ja`를 더한다. `structuredData.ts`의 `Lang` 타입과 `inLanguage`에 `ja`를 더한다.
- 그 전까지 JP 클라이언트 번역은 유지한다.

**Out of scope**
- 18개 한국어 페이지 전체를 `/en/*`·`/ja/*`로 미러링하는 일. 규모가 크고 `/en` 랜딩과 겹친다. 1단계 결과를 보고 다시 판단한다.
- 클라이언트 번역(`data-i18n`) 제거
- 지역 IP 기반 자동 이동(Googlebot이 미국 IP라 한국어 순위를 잃는다, `i18n.ts:128-132` 주석)
- pickyglobal.com 쇼핑몰(별도 사이트)

## 3. User scenarios
- **싱가포르 브랜드 마케터**: "photo booth rental Seoul pop-up"으로 검색해 `/en/photo-booth-rental-korea`에 들어와 영문 견적 폼을 보낸다.
- **미국 카페 사장님**: "receipt photo booth for sale"로 `/en/receipt-photo-booth`에 들어와 배송·A/S 정보를 본다.
- **한국어 페이지를 보던 외국인**: `/photobooth-purchase`에서 EN을 누르면 `/en/photo-booth-for-sale`로 간다.
- **Google**: `/photobooth-purchase`와 `/en/photo-booth-for-sale`을 hreflang 짝으로 인식해 언어별 검색 결과에 맞는 쪽을 보여 준다.

## 4. Acceptance criteria
- [ ] AC-1: 1단계 영문 페이지가 각각 200이고 `<html lang="en">`, 영문 title·description·H1, canonical을 가진다. 서버 HTML에 한글이 없다(고유명사 표기 제외).
- [ ] AC-2: 짝이 있는 모든 페이지가 hreflang `ko`·`en`·`x-default`를 서로 단다. 대상 URL은 모두 200이고 canonical과 바이트 단위로 같다.
- [ ] AC-3: 짝이 없는 페이지에는 hreflang이 없다(지금 규칙 유지).
- [ ] AC-4: 사이트맵에 새 영문 URL이 있다. 사이트맵 자체에는 hreflang alternate를 넣지 않는다(HTML에만 넣어 중복을 피한다).
- [ ] AC-5: 한국어 페이지 EN 버튼은 짝이 있으면 짝 페이지로 이동하고, 없으면 같은 주소에서 문구를 바꾼다.
- [ ] AC-6: 영문 페이지마다 견적 경로(`/en#contact` 폼 또는 같은 폼 컴포넌트)가 있고, `generate_lead`(form_id=`overseas_quote`)가 발생한다.
- [ ] AC-7: Search Console URL 검사에서 새 페이지의 "사용자가 선언한 표준"과 "Google이 선택한 표준"이 같다(출시 2주 뒤).
- [ ] AC-8: 한국어 페이지의 기존 title·canonical·색인 상태가 바뀌지 않는다.
- [ ] AC-9: `llms.txt` "English pages" 목록에 새 페이지가 있다.
- [ ] AC-10: `npm run build` 성공, 새 페이지 Lighthouse SEO 100.

## 5. Non-functional requirements
- **정합성**: 수치·사양은 한국어 페이지와 같은 데이터(`company.ts`, `products.ts`, `enProductNames.ts`)에서 읽는다.
- **성능**: 영문 페이지에는 ko/jp 사전을 싣지 않는다(`specs/performance-third-party.md` 2단계와 맞춘다).
- **규칙**: 끝 슬래시 없는 canonical(`pageUrl()`)을 쓴다. `PUBLIC_` 환경변수를 쓰지 않는다.

## 6. Open questions
- [ ] 우선 타깃 시장은? (싱가포르 / 영미권 / 일본 / 동남아)
- [ ] 해외 매출 목표: 렌탈(해외 행사)과 기기 판매·수출 중 무엇이 먼저인가?
- [ ] 영문 카피를 누가 검수하는가? 원어민 검수 예산이 있는가?
- [ ] 해외 견적 수신처는 지금처럼 `pickyglobal@gmail.com`인가?(#44)
- [ ] 일본어 2단계를 할지, 한다면 언제인가?

## 7. Test plan
- AC-1, 2, 3, 8: 빌드 산출물에서 hreflang·canonical·lang을 검사하는 스크립트(모든 짝의 상호 참조와 200 응답 확인)
- AC-4, 9: 사이트맵·llms.txt 확인
- AC-5: 브라우저에서 짝 있는 페이지와 없는 페이지의 EN 버튼 동작 확인(한국·미국 geo 캐시 각각)
- AC-6: GTM 미리보기에서 테스트 제출(테스트 규칙은 `specs/conversion-tracking.md` 5장)
- AC-7: 출시 2주 뒤 Search Console
- AC-10: Lighthouse
