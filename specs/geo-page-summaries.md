# 페이지별 GEO 요약 · FAQ 보강 · llms.txt 자동화

> Status: 🟡 draft · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 3장

## 1. Problem
ChatGPT·Perplexity·Google AI Overviews는 페이지에서 짧은 단락과 표를 잘라 답에 쓰고 출처로 링크한다. 피키픽 랜딩 페이지는 FAQ와 정의문이 있지만 몇 가지가 빠져 있다.
- **바로 인용할 수 있는 조건 정리가 없다.** 최소 이용 시간 4시간, 설치·철거 포함, 전국 출장, 인화 규격, 견적 회신 시간 같은 정보가 본문 여러 곳에 흩어져 있다.
- **날짜와 근거가 없다.** "16,000건", "500대"에 집계 기준이 없다. 랜딩 페이지에는 업데이트 날짜가 없다. 블로그 저자는 회사명뿐이다.
- **"얼마예요?"에 답할 곳이 없다.** 비용 질문이 가장 많은데 가격 범위나 견적 기준을 설명하는 곳이 없다.
- **llms.txt가 사례 82건 중 3건만 소개한다.** 그중 하나(스포티파이 글)는 본문이 209자다.
- **블로그 본문이 서비스 페이지로 링크하지 않는다.**

경쟁사 캐럿은 대여 페이지에 "대여 조건 한눈에 보기 / 진행 절차 / 사양 / 업체 비교 시 확인할 포함 범위 / FAQ"를 표로 둔다. 아우라픽은 llms.txt에 사례 60건을 날짜·장소와 함께 나열한다.

## 2. Scope
**In scope**
1. **요약 블록 컴포넌트** `src/components/seo/KeyFacts.astro`를 새로 만든다. H1 바로 아래에 둔다.
   - 정의문 1~2문장: "○○는 …입니다" 형식, 60~120자
   - 핵심 사실 표 4~6행: 예) 이용 시간 / 포함 사항 / 지역 / 인화 규격 / 견적 회신
   - "최종 업데이트 YYYY-MM-DD" 표시. 같은 값을 WebPage `dateModified`에도 넣는다.
   - 대상 페이지 8곳: `/photobooth-rental`, `/rental`, `/corporate-event`, `/popup-photobooth`, `/retro-photobooth`, `/photobooth-purchase`, `/photobooth-startup`, `/ai-photobooth`
   - `data-i18n` 키를 달아 EN/JP 전환을 지원한다.
2. **"업체 고를 때 확인할 것" 표**를 `/photobooth-rental`에 넣는다. 항목: 라인업, 맞춤 제작 범위, 설치·철거, 현장 장애 대응, 인화 규격, 데이터·QR. 피키픽이 실제로 제공하는 사실만 적는다.
3. **FAQ 보강**: 각 페이지 FAQ에 질문형 검색어 2~3개를 더한다(예: "포토부스 대여 비용은 어떻게 정해지나요?", "몇 주 전에 예약해야 하나요?", "지방 행사도 되나요?"). 답은 40~80자로 첫 문장에서 결론을 말한다. FAQPage JSON-LD에도 반영한다.
4. **수치 근거 각주**: "누적 16,000건 이상(2020~2026, 렌탈·판매 기기 행사 합계 — 기준 확정 필요)"처럼 기준을 짧게 단다. 값은 `company.ts` 한 곳에서 읽는다.
5. **블로그 저자**: Sanity `blogAuthor`가 이미 있다. 글에 사람 저자(이름·직함)를 표시하고 `BlogPosting.author`를 `Person`으로 만든다. 회사는 `publisher`로 둔다.
6. **llms.txt 자동 생성**: `public/llms.txt`를 `src/pages/llms.txt.ts` 엔드포인트로 옮긴다.
   - 고정 문단은 지금 내용을 그대로 쓴다.
   - "Case studies"는 Sanity 공개 포트폴리오 최신 30건을 "브랜드 · 기기 · 날짜" 형식으로 만든다.
   - 블로그는 본문 1,000자 이상인 글만 넣는다.
7. **엔티티 정리**: `company.ts` description의 고객사 목록을 llms.txt와 같게 맞춘다. 현대자동차는 근거를 확인한 뒤에만 남긴다. "9종 / 9종 이상" 표기를 하나로 통일한다.

**Out of scope**
- 블로그 새 글 작성(콘텐츠 작업, `specs/keyword-landing-pages.md`에서 일정 제안)
- 정확한 가격표 공개(사업 결정 필요, 6장)
- 영문·일문 별도 주소(`specs/i18n-static-urls-hreflang.md`)

## 3. User scenarios
- **AI 답변 엔진**: "서울 포토부스 대여 업체 어떻게 골라?"에 대한 답에 피키픽의 "업체 고를 때 확인할 것" 표와 링크가 인용된다.
- **행사 담당자**: `/corporate-event`를 열자마자 H1 아래 표에서 이용 시간·포함 사항·견적 회신 시간을 본다.
- **AI 크롤러**: `/llms.txt`에서 최근 사례 30건의 브랜드·기기·날짜를 읽고 사례 페이지로 들어간다.

## 4. Acceptance criteria
- [ ] AC-1: 대상 8개 페이지의 H1 바로 다음에 요약 블록이 있다. 정의문, 사실 표 4행 이상, 업데이트 날짜가 서버 HTML에 들어 있다(JS 없이 보임).
- [ ] AC-2: 각 페이지 WebPage JSON-LD에 `dateModified`가 있고, 화면의 날짜와 같다.
- [ ] AC-3: 요약 블록의 수치(시간·지역·규격·건수)가 `company.ts`와 기존 FAQ 답과 모순되지 않는다.
- [ ] AC-4: 대상 페이지마다 FAQ가 2개 이상 늘었고 FAQPage JSON-LD와 화면 문구가 같다.
- [ ] AC-5: `/photobooth-rental`에 "업체 고를 때 확인할 것" 표가 `<table>`로 있다.
- [ ] AC-6: 블로그 글 JSON-LD `author`가 `Person`(name, jobTitle)이고 화면에 저자가 보인다. 저자가 없는 글은 지금처럼 회사로 둔다.
- [ ] AC-7: `https://picky-pic.com/llms.txt`가 `text/plain; charset=utf-8`로 200을 응답하고, 사례가 30건(공개 사례가 그보다 적으면 전부) 나온다. 본문 1,000자 미만 글은 없다.
- [ ] AC-8: `company.ts`, llms.txt, 홈 문구에서 고객사 목록과 라인업 수 표기가 같다.
- [ ] AC-9: JP/EN 전환 시 요약 블록도 바뀐다(한글 잔존 0, 고유명사 제외).
- [ ] AC-10: Google 리치 결과 테스트에서 대상 페이지 FAQPage·BreadcrumbList에 오류가 없다.
- [ ] AC-11: `npm run build` 성공, Lighthouse SEO 100 유지, CLS 0.1 이하 유지.

## 5. Non-functional requirements
- **사실성**: 운영 중인 서비스와 확인된 수치만 쓴다. 근거가 없는 고객사·수치는 넣지 않는다.
- **법적 표현**: 스킨코드·퍼스널컬러 문구는 기존 스펙 AC-13(의료 표현 금지)을 따른다.
- **성능**: 요약 블록에 이미지나 스크립트를 쓰지 않는다.

## 6. Open questions
- [ ] 가격 범위("반나절 ○○만 원부터" 등)를 공개할 것인가? 공개하지 않으면 "견적 기준" 설명으로 대신한다.
- [ ] 16,000건·500대의 집계 기준과 기간은? 현대자동차 사례 근거는?
- [ ] 블로그 저자로 실명을 쓸 사람과 직함은?
- [ ] 랜딩의 "최종 업데이트"는 사람이 바꿀 때 직접 고치는가, 파일 수정일(git)을 쓰는가?

## 7. Test plan
- AC-1, 5, 9: `curl`로 받은 HTML 검사(JS 끔). JP/EN은 브라우저에서 확인한다.
- AC-2, 4, 6, 10: JSON-LD 파싱 스크립트 + Google 리치 결과 테스트(수동)
- AC-3, 8: 수치·고객사 grep 대조
- AC-7: `curl -sI /llms.txt`, 줄 수·사례 수 확인
- AC-11: 빌드, Lighthouse 모바일 3회
