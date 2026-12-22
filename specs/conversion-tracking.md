# 전환 이벤트 트래킹 바로잡기

> Status: 🔵 implemented — 사이트 코드 (2026-12-16, 2026-12-22 운영 배포) · GTM·관리자 작업 대기 · Owner: pickypic · Created: 2026-12-16 · 근거: `docs/marketing-audit-2026-12.md` 5-1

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
   - `form_start`: 렌탈 폼(`.rk form`, 2026-12-22 개편)이나 신년 할인 폼(`/newyear2027`, `.pk form`)에 방문자가 처음 입력할 때 페이지당 한 번 보낸다. `form_id: 'rental_inquiry'`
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
- [x] AC-1: GTM 미리보기에서 홈·`/rental` 페이지뷰 때 Meta `Lead`가 발생하지 않는다. *(GTM 작업 후)*
- [ ] AC-2: `/rental` 폼을 테스트 데이터로 제출하면 `generate_lead`(form_id=`rental_inquiry`)가 한 번 발생한다. 이때 GA4 이벤트, Meta Lead, 네이버 전환이 각각 한 번씩 발생한다. *(GTM 작업 후)*
- [ ] AC-3: 전송 실패를 흉내 내면(네트워크 차단) `form_error`만 발생하고 전환 태그는 발생하지 않는다.
- [ ] AC-4: `/collaboration`, `/en` 폼도 각자의 `form_id`로 AC-2와 같이 동작한다. *(GTM 작업 후)*
- [ ] AC-5: 전화·카카오·이메일·스마트스토어 링크 클릭이 GA4에 `contact_click`으로 `contact_method`·`link_location`과 함께 들어온다. *(GTM 작업 후)*
- [x] AC-6: 홈 HTML에서 `fbq('init', '1971393370916797')`가 1번만 나온다. *(Head Meta Tags 정리 후)*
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

## 10. 새 컨테이너로 이전 (2026-12-16 결정)
사이트가 쓰는 GTM-KDRFNN4H는 사장님 Google 계정 6개 어디에도 없다. 3월에 예전 사이트를 옮길 때 따라온 ID다. 사장님은 photobooth picky pic 계정의 빈 컨테이너 **GTM-PC5GCGQD**로 옮기기로 했다(2026-12-16). 9장 가이드의 개선 사항은 처음부터 새 컨테이너에 넣는다.

**지금 컨테이너(v47) 구성** — 공개 `gtm.js`에서 읽음
| 태그 | 내용 | 트리거 |
|---|---|---|
| Google 태그 | `G-YG5KHLQHJ9`, `campaign_source`=utm_source, `page_location`=Page URL | 초기화 |
| GA4 이벤트 | `rental_inquiry_submit` | 클릭 ID `inquiry-result-confirm` + 경로 `/rental` |
| 맞춤 HTML | 네이버 분석 `wcslog.js`(`s_4802d3026ad7`) + foresys `clickPrev.js` | All Pages |
| 맞춤 HTML | 네이버 전환 `wcs.trans({type:"lead"})` | 위 클릭 |
| 맞춤 HTML | Meta 픽셀 `1403027191230254` 기본 + PageView | All Pages |
| 맞춤 HTML | `fbq("track","Lead")` | All Pages ← 버그 |
| (리스너) | 요소 공개 트리거: 모든 `div`, DOM 변경 감시 | 쓰는 태그 없음 |

**새 컨테이너 구성**
- Google 태그: 그대로(초기화)
- `GA4 - site events`: `{{Event}}` + DLV 매개변수 6개, 트리거 `CE - site events`
- `rental_inquiry_submit`, 네이버 전환: 트리거 `CE - generate_lead (rental)`
- Meta 픽셀 기본: **Window 로드됨**, 페이지당 1회
- Meta Lead: `CE - generate_lead`, 설정 태그 = Meta 픽셀 기본
- 네이버 분석 + foresys: All Pages(그대로)
- 쓰지 않는 요소 공개 트리거와 클릭 트리거는 옮기지 않는다.

**순서**
1. JSON을 만들어 GTM-PC5GCGQD 작업공간에 가져온다(병합). 게시 전에는 아무 영향이 없다.
2. 새 컨테이너를 게시한다. 아직 어느 사이트도 불러오지 않으므로 운영에 영향이 없다.
3. 로컬 빌드 사본의 GTM ID를 바꿔 GA4·Meta·네이버 요청이 나가는지 확인한다.
4. **(사장님 승인 후)** 관리자 → 설정 → 외부 서비스 → GTM 컨테이너 ID를 `GTM-PC5GCGQD`로 바꾸고 재배포한다. 되돌리려면 `GTM-KDRFNN4H`를 다시 넣는다. 코드 기본값도 `GTM-PC5GCGQD`로 바꿨으므로 칸을 비우면 새 컨테이너가 쓰인다.

**위험**
- GA4 속성 `G-YG5KHLQHJ9`와 Meta 픽셀 `1403…`의 소유자가 예전 관리자일 수 있다. 그래도 데이터는 같은 곳으로 간다. 다만 사장님이 보고서를 볼 수 있는지는 따로 확인해야 한다.
- 이전 직후 며칠은 GA4 보고서에서 `rental_inquiry_submit`이 버튼 클릭이 아니라 접수 완료 기준으로 잡힌다. 클릭은 접수 뒤에 누르는 확인 버튼이라 수치는 거의 같다.

**진행 기록 (2026-12-16)**
- GTM-PC5GCGQD 작업공간에 JSON으로 가져옴(추가 18, 수정·삭제 0). **버전 2로 게시**. 아직 어느 사이트도 이 컨테이너를 불러오지 않는다.
- 로컬 사본(2단계 빌드, GTM ID만 교체)에서 분석 요청을 기록하되 실제 전송은 막은 채 확인:
  - 홈: GA4 `page_view`, 네이버 분석, foresys, Meta PageView(1971·1403 각 1번, load 뒤). **Lead 없음.**
  - `/rental`에서 `contact_click`·`form_start`·`generate_lead(form_id=rental_inquiry)` 발생 시: GA4 `contact_click`·`form_start`·`generate_lead`·`rental_inquiry_submit`, Meta Lead(1971·1403 각 1번), 네이버 전환
  - headless Chrome 기본 UA("HeadlessChrome")에서는 Meta가 전송하지 않아, 일반 UA로 측정했다.
- 운영 사이트 전환 방법: 관리자 siteSettings `gtmContainerId`의 현재 값이 `GTM-KDRFNN4H`다(코드 기본값 아님). 이 칸을 `GTM-PC5GCGQD`로 바꾸고 저장하면 재빌드된다. 되돌리려면 `GTM-KDRFNN4H`를 다시 넣는다.
- 발견: GTM 데이터 영역은 키 값을 다음 이벤트에도 유지한다. 그래서 `generate_lead`에 직전 클릭의 `contact_method`·`link_location`이 붙어 나간다. 기존 컨테이너에서도 같다. 사이트 push 쪽에서 해당 키를 `undefined`로 비우면 고쳐진다(후속).
- **운영 전환 완료 (2026-12-16 16:29 KST, 사장님 승인)**: 관리자 siteSettings `gtmContainerId`를 `GTM-KDRFNN4H` → `GTM-PC5GCGQD`로 저장하고 재빌드했다. 운영 홈에서 로드된 컨테이너는 `GTM-PC5GCGQD` 하나다. 분석 요청을 막은 상태로 확인했다: GA4 `page_view`, 네이버 분석, foresys, Meta 1403 PageView. **Lead 없음.**
- 남은 일: 9장 E-3(실제 테스트 문의 1건으로 Lead·GA4·네이버 확인), F(GA4 주요 이벤트·맞춤 측정기준), 새 컨테이너에 관리자 1명 추가, 코드 기본값(`BaseLayout.astro`, `company.ts`)과 CLAUDE.md의 GTM ID 갱신.
- **실제 테스트 문의 (2026-12-16, 사장님 요청)**: 운영 `/rental`에 `[TEST] GTM 전환 확인` 1건 접수(EmailJS 200, `/api/sanity` 200, 화면 "문의가 접수되었습니다"). 실제로 나간 요청: GA4 `generate_lead`(form_id=rental_inquiry, lead_type=rental, page_language=ko)와 `rental_inquiry_submit`, 네이버 전환(lead). 이때 이전 클릭의 `contact_method`·`link_location` 값은 붙지 않았다. Meta는 운영에서 POST 본문으로 보내 이 실행에서는 이벤트 이름을 읽지 못했다. 그래서 같은 페이지에서 `generate_lead`만 재현하고 전송은 막은 채 다시 확인했다: 1971·1403 각각 Lead 1번. 9장 E-3 완료.
- **마케팅팀 공유 (2026-12-16)**: 마케팅팀(이은진 님)에 따르면 예전 `GTM-KDRFNN4H`는 마케팅 메일 계정에 연결돼 있다. 사장님 결정에 따라 새 컨테이너를 유지한다. 마케팅 메일 `pickypic.marketing@gmail.com`을 GTM 계정 "pickypic photobooth"의 **관리자**로 추가했고, 컨테이너 `GTM-PC5GCGQD`의 **게시** 권한도 줬다. 상태는 "액세스 권한 있음"이다. 이것으로 "관리자 1명 추가"는 끝났다.
  - 마케팅팀에 알릴 것: 예전 컨테이너를 고쳐도 이제 사이트에 반영되지 않는다. Meta Lead 수는 실제 문의 수로 줄어든다(예전에는 모든 방문을 Lead로 셌다). `rental_inquiry_submit`은 확인 버튼 클릭이 아니라 접수 완료를 기준으로 센다.
- **GA4 (보류)**: photobooth picky pic 계정에 GA4 속성이 있다(`a386738972` / `p527335957`, 웹 스트림 "피키픽홈페이지" https://picky-pic.com/, 스트림 ID 13784334894). 최근 48시간 동안 데이터가 들어오고 있다. 측정 ID가 `G-YG5KHLQHJ9`인지는 아직 확인하지 못했다. "스트림 추가" 버튼이 비활성이라 이 계정은 편집 권한이 없을 수 있다. 9장 F(주요 이벤트·맞춤 측정기준)는 마케팅팀이 GA4 관리자와 변경 가능 여부를 답할 때까지 보류한다.
  - Aside 콘텐츠 필터가 analytics.google.com을 막는다. "Continue once"는 한 번만 적용된다. 그런데도 authuser 2·3·4로는 열렸고 0·1·5는 막혔다.
- **마케팅팀 답 (2026-12-16)**:
  - **GTM 태그**: 마케팅팀이 Meta Lead에서 협업 문의를 빼고, 국내 렌탈과 해외 견적을 나눠 광고 성과를 보도록 직접 고친다.
  - **GA4 맞춤 측정기준**: `form_id` 하나만 추가한다.
  - **GA4 주요 이벤트**: `generate_lead`로 지정한다. 기존 `rental_inquiry_submit`은 렌탈 문의가 중복으로 잡히므로 마케팅팀이 주요 이벤트에서 해제한다.
  - **사이트가 보내는 `generate_lead`의 `form_id` 값**:
    - `rental_inquiry`: `/rental`, lead_type `rental`
    - `overseas_quote`: `/en`, lead_type `overseas`
    - `collaboration_inquiry`: `/collaboration`, lead_type은 협업 유형 값
  - Aside가 에이전트 탭에서 analytics.google.com을 계속 막는다(허용 목록에 넣은 뒤에도 그랬다). 그래서 GA4 두 항목은 사장님이 직접 적용한다(2026-12-16).
  - GA4 계정 "피키글로벌"에 photobooth picky pic 계정이 원래 뷰어 권한만 있어서 액세스를 요청했다(관리자 역할 권장). 승인은 받았다(2026-12-16). 맞춤 측정기준 `form_id`와 주요 이벤트 `generate_lead`는 사장님이 GA4 화면에서 직접 적용한다.
  - **적용 결과 (2026-12-16)**: 맞춤 측정기준 `form_id`(범위 이벤트, 매개변수 `form_id`)를 만들었다. 이 GA4 속성이 사이트가 쓰는 속성임도 확인했다. `rental_inquiry_submit`이 "피키픽홈페이지" 스트림에서 활성으로 표시되기 때문이다. `generate_lead`는 아직 이벤트 목록(최근 활동)에 반영되지 않았다(테스트 문의가 16:30쯤 들어감). 그래서 **다음 날 이벤트 → 최근 활동에서 별표로 주요 이벤트를 지정한다.** "이벤트 만들기"로 만들면 page_view에 묶인 가짜 이벤트가 생기니 쓰지 않는다.

**운영 배포 확인 (2026-12-22, PR #47·#51)** — 전송 요청을 막고 운영 사이트에서 확인했다. 실제 접수는 하지 않았다.
- 9개 페이지에서 GTM은 `GTM-PC5GCGQD` 하나만 로드된다. 페이지뷰 때 Meta는 픽셀 2개의 `PageView`만 나가고 `Lead`는 없다(AC-1).
- 새 렌탈 폼: 첫 입력 때 `form_start` 1번, 접수 성공 때 `generate_lead` 1번, 메일 실패 때 `form_error`만 나간다. `/rental?ai=1`의 자동 선택은 `form_start`로 세지 않는다.
- 새 폼은 접수 성공 때 `inquiry_submit_success`도 보낸다. GTM은 `generate_lead`로 전환을 세므로 이 신호를 전환 트리거로 추가하면 두 번 잡힌다.
- AC-6: 통과(2026-12-22 15:07 KST). 사장님 요청으로 관리자 Head Meta Tags 칸을 비웠고, 운영 21개 페이지에서 `init`이 1번씩만 나온다. 첫 재빌드에서는 `/about`, `/ai-personal-color`에 옛 값이 남아 한 번 더 빌드했다(`specs/build-fresh-sanity-data.md`). 지우기 전 상태: 홈 HTML에 픽셀 `1971393370916797`의 `init`이 2곳 있다. 사이트 코드의 지연 로드 1곳과, 관리자 Head Meta Tags 칸에 남아 있는 `<!-- Meta Pixel Code -->` 블록 1곳이다. 이 블록은 페이지를 여는 즉시 픽셀을 부르므로 지연 로드 효과도 줄인다. 사장님이 관리자에서 지우면 해결된다(2장 3번).
