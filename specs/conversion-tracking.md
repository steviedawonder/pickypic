# 전환 이벤트 트래킹 바로잡기

> Status: 🔵 implemented — 사이트 코드 (2026-12-16, 배포 전) · GTM·관리자 작업 대기 · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 5-1

## 1. Problem
사이트는 문의가 실제로 접수됐을 때만 `generate_lead`를 보낸다(`form_id`: `rental_inquiry`, `collaboration_inquiry`, `overseas_quote`, 그리고 `lead_type`, `page_language`). 연락 클릭은 `contact_click`으로 보낸다(`BaseLayout.astro:466-484`). 그런데 GTM 컨테이너(버전 47)에는 이 이벤트를 받는 트리거가 없다.

GTM에 걸린 전환 태그는 이렇게 동작한다.
- `fbq("track","Lead")`가 **All Pages**에서 발생한다. 그래서 Meta 광고가 페이지뷰를 리드로 학습한다.
- GA4 `rental_inquiry_submit`과 네이버 전환(`wcs.trans`)은 결과 팝업 확인 버튼(`#inquiry-result-confirm`) 클릭에서 발생한다. 전송에 실패해도 전환으로 잡힌다.
- 협업 문의와 영문 문의는 어떤 도구에도 전환으로 잡히지 않는다.

Meta 픽셀 `1971393370916797`은 관리자 Meta Pixel ID 칸(`BaseLayout.astro`)과 관리자 Head Meta Tags 칸에 이중으로 설치돼 PageView가 두 번 잡힌다. GTM에는 다른 픽셀 `1403027191230254`가 있다. 네이버 분석(`s_4802d3026ad7`)은 GTM에만 있다(관리자 칸은 비어 있음, 중복 아님). Kakao 픽셀은 설정돼 있지 않다.

## 2. Scope
**In scope**
1. **GTM**(코드 밖. 사장님 또는 담당자가 9장의 가이드대로 작업)
   - 데이터 영역 변수와 맞춤 이벤트 트리거를 만든다.
   - GA4 이벤트 태그 하나로 `generate_lead`·`contact_click`·`form_error`·`form_start`·`cta_click`을 보낸다.
   - Meta Lead 태그를 `generate_lead` 트리거로 옮긴다.
   - `rental_inquiry_submit`과 네이버 전환을 `generate_lead`(rental)로 옮긴다.
   - Meta 픽셀 기본 태그(`1403…`)를 "Window 로드됨"으로 늦춘다(성능 스펙의 지연 로드 결정과 맞춤).
2. **사이트 코드**
   - `form_start`: 렌탈 폼(`#rental-form` 또는 그 폼)의 첫 입력에서 페이지당 한 번 보낸다. `form_id: 'rental_inquiry'`
   - `cta_click`: `/rental`로 가는 링크를 누르면 보낸다. `link_location`은 `hero`/`header`/`footer`/`floating`/`content`
   - 둘 다 `BaseLayout.astro`의 기존 위임 클릭 리스너 옆에 둔다.
3. **관리자 데이터**(사장님이 직접): 관리자 → 설정 → 코드 삽입 → **Head Meta Tags** 칸에서 `<!-- Meta Pixel Code -->`부터 `<!-- End Meta Pixel Code -->`까지(그 칸의 내용 전체)를 지우고 저장한다. 관리자 Meta Pixel ID 칸(`1971393370916797`)은 그대로 둔다.

**결정 사항 (2026-12-16)**
- 두 Meta 픽셀을 모두 유지한다. 어느 쪽이 광고용인지는 이벤트 관리자에서 확인한 뒤 정리한다. GTM Lead 태그(`fbq('track','Lead')`)는 페이지의 모든 픽셀로 가므로 두 픽셀 모두 실제 Lead만 받게 된다.
- 리드 가치(`value`)는 넣지 않는다.
- `lead_type`은 이미 구현돼 있다(rental / 협업 분류값 / overseas).

**Out of scope**
- 새 분석 도구, 서버 사이드 태깅, Meta CAPI, 쿠키 동의 배너, 광고 캠페인 설정
- Claude가 GTM·Meta·GA4 계정을 직접 바꾸는 일

## 3. User scenarios
- **마케터**: GA4 "주요 이벤트"에서 `generate_lead`를 `form_id`별로 보고, 관리자 문의 관리의 건수와 맞춰 본다.
- **광고 운영자**: Meta 이벤트 관리자에서 Lead가 하루 수 건(실제 문의 수)으로 줄어든다.
- **사장님**: 전송이 실패한 문의는 `form_error`로 보이고 전환에는 잡히지 않는다.

## 4. Acceptance criteria
- [ ] AC-1: GTM 미리보기에서 홈·`/rental` 페이지뷰 때 Meta `Lead`가 발생하지 않는다. *(GTM 작업 후)*
- [ ] AC-2: `/rental` 폼을 테스트 데이터로 제출하면 `generate_lead`(form_id=`rental_inquiry`)가 한 번 발생한다. 이때 GA4 이벤트, Meta Lead, 네이버 전환이 각각 한 번씩 발생한다. *(GTM 작업 후)*
- [ ] AC-3: 전송 실패를 흉내 내면(네트워크 차단) `form_error`만 발생하고 전환 태그는 발생하지 않는다.
- [ ] AC-4: `/collaboration`, `/en` 폼도 각자의 `form_id`로 AC-2와 같이 동작한다. *(GTM 작업 후)*
- [ ] AC-5: 전화·카카오·이메일·스마트스토어 링크 클릭이 GA4에 `contact_click`으로 `contact_method`·`link_location`과 함께 들어온다. *(GTM 작업 후)*
- [ ] AC-6: 홈 HTML에서 `fbq('init', '1971393370916797')`가 1번만 나온다. *(Head Meta Tags 정리 후)*
- [x] AC-7: `form_start`는 렌탈 폼에서 페이지당 최대 1번 발생한다.
- [x] AC-8: `cta_click`은 `/rental`로 가는 링크에서만 발생하고 이동을 막지 않는다. 히어로 버튼은 `link_location: 'hero'`다.
- [ ] AC-9: 배포 1주 뒤 GA4 `generate_lead` 수와 관리자 문의 수의 차이가 ±10% 이내다.

## 5. Non-functional requirements
- **Privacy**: 이벤트에 이름·전화·이메일·회사명 같은 입력값을 넣지 않는다. URL 쿼리에도 넣지 않는다.
- **Performance**: 새 스크립트 파일을 추가하지 않는다. 클릭 리스너는 기존 위임 리스너에 붙인다.
- **문의 테스트**: 실제 고객 문의와 섞이지 않게 테스트 문의는 이름에 `[TEST]`를 붙이고 관리자에서 바로 지운다.

## 6. Open questions
- [x] 광고용 픽셀 → 모름. 둘 다 유지하고 중복만 없앤다.
- [x] GTM 작업자 → 사장님/담당자가 9장 가이드로 작업한다.
- [x] 네이버 공통 스크립트 중복 → 없음(GTM에만 있음).
- [x] 리드 가치 → 넣지 않는다.
- [ ] (나중에) 이벤트 관리자에서 광고용 픽셀을 확인한 뒤 안 쓰는 픽셀을 정리한다.

## 7. Test plan
- AC-3, 7, 8: 로컬 빌드에서 `window.dataLayer`를 확인한다(브라우저 콘솔). 폼은 제출하지 않고 입력·클릭만 한다.
- AC-1, 2, 4, 5: GTM 작업 뒤 운영에서 GTM 미리보기(Tag Assistant)로 확인한다. 제출은 위 테스트 규칙을 따른다.
- AC-6: `curl -s https://picky-pic.com/ | grep -o "fbq('init'" | wc -l`. 정리 뒤에는 1이 나와야 한다.
- AC-9: 배포 7일 뒤 GA4 탐색 보고서와 관리자 문의 목록을 대조한다.
- 회귀: 렌탈·협업·영문 폼 제출 성공 화면, 이메일 알림 수신.

## 8. Implementation notes
- Key files: `src/layouts/BaseLayout.astro`(`cta_click`, `form_start`). 히어로 버튼(`.hero-btn`)의 연락 클릭도 이제 `link_location: 'hero'`로 기록된다(이전 'content').
- 로컬 확인(2026-12-16): 홈 히어로 "렌탈문의" 클릭 → `cta_click`/`hero`, `/rental` 입력 2번 → `form_start` 1번, 전화 링크 → `contact_click`/`phone`/`content`.
- Rollback: 커밋을 되돌리면 된다. GTM은 이전 버전(47)으로 게시하면 된다.

## 9. GTM 작업 가이드 (tagmanager.google.com → 컨테이너 GTM-KDRFNN4H → 작업공간)

**A. 변수** (변수 → 사용자 정의 변수 → 새로 만들기 → 데이터 영역 변수, 버전 2)
- `DLV - form_id` (데이터 영역 변수 이름: `form_id`)
- `DLV - lead_type` (`lead_type`)
- `DLV - contact_method` (`contact_method`)
- `DLV - link_location` (`link_location`)
- `DLV - error_type` (`error_type`)
- `DLV - page_language` (`page_language`)

**B. 트리거** (트리거 → 새로 만들기 → 맞춤 이벤트)
- `CE - generate_lead`: 이벤트 이름 `generate_lead`, 모든 맞춤 이벤트
- `CE - generate_lead (rental)`: 이벤트 이름 `generate_lead`, 일부 맞춤 이벤트 → `DLV - form_id` 같음 `rental_inquiry`
- `CE - site events`: 이벤트 이름 `generate_lead|contact_click|form_error|form_start|cta_click`, **정규 표현식 일치 사용** 체크

**C. GA4 이벤트 태그 1개** (태그 → 새로 만들기 → Google 애널리틱스 → Google 애널리틱스: GA4 이벤트)
- 측정 ID: `G-YG5KHLQHJ9`
- 이벤트 이름: `{{Event}}` (기본 제공 변수 Event를 켜야 함: 변수 → 구성 → Event 체크)
- 이벤트 매개변수: `form_id`={{DLV - form_id}}, `lead_type`={{DLV - lead_type}}, `contact_method`={{DLV - contact_method}}, `link_location`={{DLV - link_location}}, `error_type`={{DLV - error_type}}, `page_language`={{DLV - page_language}}
- 트리거: `CE - site events`
- 이름: `GA4 - site events`

**D. 기존 태그 수정**
1. `fbq("track","Lead")` 맞춤 HTML 태그 → 트리거에서 **All Pages 삭제**, `CE - generate_lead` 추가
   - 고급 설정 → 태그 순서 지정 → "이 태그가 실행되기 전에 설정 태그 실행"에 Meta 픽셀 기본 태그를 고른다(픽셀이 늦게 뜨더라도 Lead 전에 초기화되게 함)
2. Meta 픽셀 기본 태그(`1403027191230254`, 맞춤 HTML) → 트리거 All Pages를 **Window 로드됨**(새 트리거: 트리거 유형 "Window 로드됨", 모든 Window 로드 이벤트)으로 바꾼다
3. GA4 이벤트 `rental_inquiry_submit` → 트리거를 `CE - generate_lead (rental)`로 바꾼다(이전 보고서와 이어 보기 위해 남긴다)
4. 네이버 전환(`wcs.trans`) 맞춤 HTML 태그 → 트리거를 `CE - generate_lead (rental)`로 바꾼다
5. 클릭 트리거(클릭 ID `inquiry-result-confirm` + 페이지 경로 `/rental`)는 쓰는 태그가 없어지면 삭제한다

**E. 미리보기 → 확인 → 게시**
1. 미리보기에 `https://picky-pic.com/`을 넣는다. 홈에서 "Tags Fired"에 Lead 태그가 **없어야** 한다.
2. `/rental`에서 전화번호 링크를 눌러 `contact_click`이 보이는지 확인한다(전화 앱이 뜨면 취소한다).
3. 테스트 문의를 이름 `[TEST]`로 한 번 제출한다. `generate_lead`에서 GA4·Lead·네이버 전환이 각각 1번씩 발생하는지 본다. 관리자 문의 관리에서 그 문의를 지운다.
4. 제출 → 버전 이름 "Lead 트리거를 generate_lead로 교체" → 게시

**F. GA4** (analytics.google.com → 관리 → 데이터 표시 → 이벤트)
- 이벤트가 들어온 뒤(최대 24시간) `generate_lead` 옆 "주요 이벤트로 표시"를 켠다.
- 관리 → 맞춤 정의 → 맞춤 측정기준으로 `form_id`, `lead_type`, `contact_method`, `link_location`(이벤트 범위)을 만든다.
