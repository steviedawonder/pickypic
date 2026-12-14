# /en 페이지 광고 캠페인 대응 수정

> Status: 🔵 implemented (2026-12-10, 배포 전) · Owner: pickypic · Created: 2026-12-10

## 1. Problem
레트로피키(`rp_1210`)와 스킨코드(`sc_1210`) 해외 광고를 `picky-pic.com/en`으로 보낸다. 지금은 문의가 들어와도 어느 광고에서 왔는지 알 수 없어 광고별 성과를 비교할 수 없다. 또 페이지에 스킨코드 설명이 없어서 스킨코드 광고를 보고 온 사람이 볼 내용이 없다.

출처: 2026-12-10 이은진 님 Slack 요청(15:48, 16:07).

## 2. Scope
**In scope** (`src/pages/en/index.astro`)
1. **utm_campaign 전송**
   - 문의 폼에 숨은 필드 `utm_campaign`을 넣고 접속 URL의 값으로 채운다.
   - 값은 같은 탭에서 유지한다(sessionStorage). 화면의 떠 있는 문의 버튼이 `/en#contact`로 이동하면서 주소의 `?utm_campaign=`이 사라지기 때문이다. 새 값으로 다시 들어오면 새 값으로 바꾼다.
   - 알림 메일과 관리자 문의함의 **문의 내용 맨 위**에 `Campaign: rp_1210`으로 넣는다. EmailJS 템플릿, API, Sanity 스키마는 바꾸지 않는다. 맨 위에 두는 이유는 API가 문의 내용을 2,000자에서 자르기 때문이다.
   - 값이 없으면 이 줄을 넣지 않는다. 값은 100자까지만 쓴다.
2. **The object**: 라벨·제목·본문 세 문단만 남긴다. 이미지, Enclosure, Capture, Power, Wood finishes를 지우고, 그 때문에 쓰이지 않게 된 코드도 지운다.
3. **Scale**: 화면 왼쪽 끝에서 시작하는 제품 그림 줄을 위 제목·본문과 같은 폭(`max-w-7xl`) 안으로 들인다. 제품 간 높이 비율은 그대로 둔다.
4. **Software 섹션 신설**: Lineup 바로 아래에 SKIN·CODE 설명을 넣는다.
   - 문구는 `/skincode`의 영어 문구를 바탕으로 한다: 매장용 AI 피부·두피 분석, 피부 12항목 / 두피 5항목 / 퍼스널컬러 8톤 / 5개 언어, 매장 제품 추천, 영수증·QR 리포트, 의료 진단이 아니라는 안내.
   - 이미지는 이미 있는 `public/images/skincode/`의 사진을 쓴다.
   - 버튼은 같은 페이지의 문의 폼(`#contact`)으로 보낸다. `/skincode`는 기본이 한국어라 연결하지 않는다.
5. **제목 변경**: "Why shops keep it on the counter" → "Why Retro Picky". 아래 다섯 항목은 그대로 둔다.

**Out of scope**
- `/en/kickstarter`, `/en/singapore-photobooth`, `/rental`의 폼과 문구
- utm_source·utm_medium 등 다른 값, 관리자 화면의 캠페인별 필터·통계
- 영어 전용 `/en/skincode` 페이지

## 3. User scenarios
- **레트로피키 광고:** `/en?utm_campaign=rp_1210`으로 들어와 문의를 보내면 담당자가 메일과 관리자 문의함에서 `Campaign: rp_1210`을 본다.
- **스킨코드 광고:** `/en?utm_campaign=sc_1210`으로 들어와 Software 섹션을 읽고 버튼을 눌러 문의하면 `Campaign: sc_1210`이 남는다.
- **떠 있는 문의 버튼:** 버튼을 눌러 주소에서 값이 사라진 뒤 문의해도 캠페인이 남는다.
- **광고 없이 방문:** 문의 내용은 지금과 똑같다.

## 4. Acceptance criteria
- [x] AC-1 `?utm_campaign=rp_1210`으로 들어와 보내면 EmailJS와 `/api/sanity` 요청의 `message`에 모두 `Campaign: rp_1210`이 있다.
- [x] AC-2 떠 있는 문의 버튼을 누른 뒤 보내도 AC-1과 같다.
- [x] AC-3 utm 없이 새 탭으로 들어와 보내면 `message`에 `Campaign`이 없다.
- [x] AC-4 값에 HTML 태그가 있어도 메일 요청에는 이스케이프되어 들어간다.
- [x] AC-5 The object 섹션에 이미지, Enclosure, Capture, Power, Wood finishes가 없고 본문 세 문단은 그대로다.
- [x] AC-6 1440px·1920px에서 Scale 첫 그림의 왼쪽이 제목의 왼쪽과 맞는다.
- [x] AC-7 Lineup 바로 다음에 Software 섹션이 있고, 버튼이 `#contact`로 간다.
- [x] AC-8 제목이 "Why Retro Picky"다.
- [x] AC-9 375·768·1440px에서 이번 수정으로 생긴 페이지 가로 넘침과 깨진 이미지가 없고 `npm run build`가 통과한다.

## 5. Non-functional requirements
- **Performance:** 새 이미지는 lazy 로딩, 첫 화면은 바꾸지 않는다.
- **Security/Privacy:** 캠페인 값만 저장한다. 개인정보는 브라우저에 저장하지 않는다.
- **Accessibility/i18n:** 영어만 쓴다. 이미지에 영어 alt를 단다.
- **Compatibility:** sessionStorage가 막힌 브라우저에서도 문의 전송은 된다.

## 6. Open questions
- 없음. 정해 둔 것: 표기는 사이트의 다른 제품명에 맞춰 "Retro Picky"로 쓴다(요청 원문은 "Retro picky").

## 7. Test plan
- AC-1~4: 로컬에서 EmailJS와 `/api/sanity` 요청을 가로채 본문을 확인한다. 실제 메일·문의는 만들지 않는다.
- AC-5~8: 로컬 화면에서 요소와 좌표를 확인하고 스크린샷을 남긴다.
- AC-9: 세 폭에서 확인하고 빌드한다.
- 배포 후 picky-pic.com/en 화면과 숨은 필드 값을 확인한다.

## 8. Implementation notes (filled during/after build)
- Key files touched: `src/pages/en/index.astro`
- Migration / rollback plan: 데이터 변경 없음. PR을 되돌리면 된다.
- Scale 줄은 컨테이너(1216px)보다 32px 넓어 lg 이상 간격을 20px에서 12px로 줄였다.
- 375px에서 페이지가 7px 넘친다. 수정 전 운영 페이지도 같은 폭에서 56px 넘쳤고, Software 섹션에는 넘치는 요소가 없다.
- 2026-12-10 추가 요청: 영문 페이지의 Kickstarter 링크(헤더·모바일 메뉴·첫 화면 버튼·푸터)를 모두 뺐다. 영문 메뉴가 비어 모바일 메뉴 줄과 햄버거 버튼도 숨긴다. 이어서 `/en/kickstarter` 페이지도 지우고 `/en`으로 301 이동시킨다(`vercel.json`).
- Follow-ups: 배포 후 운영 화면과 숨은 필드 값 확인
- 2026-12-14 추가 요청: `/en` 문의 메일 수신처를 pickyglobal@gmail.com으로 바꾼다. EmailJS 템플릿은 렌탈문의와 같이 쓰므로 폼마다 `to_email`을 보내고(영문 pickyglobal, 렌탈 pickypic.photobooth), 템플릿의 To Email을 `{{to_email}}`로 바꾼다(EmailJS 대시보드, 배포 후). `/en` 화면과 영문 푸터의 이메일도 pickyglobal로 바꿨다. 구조화 데이터의 회사 이메일은 그대로.
