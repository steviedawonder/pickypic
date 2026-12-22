# 신년 교육기관·공공기관 30% 할인 문의 페이지 (/newyear2027)

> Status: 🟡 review · Created: 2026-12-21

## 1. Problem
2027년 1~3월 행사에 한해 학교·유치원·어린이집·대학교·공공기관에 모던피키·어반피키 렌탈 30% 할인을 한다. 일반 렌탈 문의(/rental)로 받으면 할인 대상인지, 어떤 기관인지 메일만 보고 알 수 없다. 할인 전용 문의 페이지가 필요하다.

## 2. Scope
**In scope**
- `/newyear2027`에 받은 디자인(`index.html`) 그대로 문의 페이지를 둔다. 문구·디자인은 바꾸지 않는다.
- 다른 페이지와 같은 `BaseLayout`(상단 메뉴, 푸터) 안에 넣는다.
- 문의는 /rental과 같은 곳(EmailJS 렌탈 템플릿 `template_zyud66s` → `pickypic.photobooth@gmail.com`, `/api/sanity` `submitInquiry` → 관리자 문의함 `렌탈문의`)으로, 같은 항목에 맞춰 보낸다.
- 이 페이지에서만 떠 있는 "렌탈문의" 버튼을 숨긴다(할인 없는 /rental로 가기 때문). 카카오톡 상담은 둔다.
- /rental의 신년 배너는 2026-12-31 18:00부터 2027-03-28 00:00 전까지(한국 시간)만 보인다.
- 보완(2026-12-22): 기기 사진 2장을 표시 크기에 맞게 줄이고, Google Fonts 대신 사이트에 담긴 글꼴을 쓰고, 처음 입력할 때 `form_start`를 보낸다. 화면 모양은 바꾸지 않는다.

**Out of scope**
- /rental의 다른 부분, 공용 컴포넌트, EmailJS 템플릿 수정.
- 홈 팝업 링크 변경(관리자 화면에서 따로 한다).
- 행사 기간이 지난 뒤 페이지 내리기.
- EN/JP 번역(한국어 전용 페이지).

## 3. 항목 매핑
| /rental 항목 (EmailJS 변수) | 들어가는 값 |
|---|---|
| 포토부스 타입 `booth_type` | `[스탠드형] 모던 피키 (W550 x L550 x H1,570)`, `[스탠드형] 어반 피키 (W500 x L500 x H1,440)` (/rental 라벨과 같은 문구) |
| 개인 or 사업자명 `company_name` | `[신년30%][기관유형] 기관명` |
| 설치 장소 `install_location` | `지역 / 주소` (주소 없으면 `주소 미정`) |
| 행사 일정 `event_schedule` | 적은 그대로 |
| 철거 일정 `removal_schedule` | 적은 내용, 없으면 `미정` |
| 행사명 `event_name`, AI 촬영 `ai_shooting`, 래핑 `wrapping` | /rental 선택지 문구, 없으면 `미정` |
| 방문 경로 `visit_route` | /rental 선택지 문구("재이용" 포함). 기타는 /rental처럼 `기타: 적은 내용` |
| 기타 문의 사항 `additional_message` | 할인코드, 기관 유형, 어반피키 색상, 설치 일정, 방문 경로(기타), 문의 내용 + /rental처럼 `AI 촬영:`, `방문경로:` 줄 |

## 4. Acceptance criteria
- [ ] AC-1: `/newyear2027`이 상단 메뉴·푸터와 함께 열리고, 디자인·문구가 받은 `index.html`과 같다.
- [ ] AC-2: 필수 항목이 비면 보내지 않고 빨간 안내가 뜬다.
- [ ] AC-3: 보내면 EmailJS에 /rental과 같은 서비스·템플릿·변수 이름으로, `/api/sanity`에 `submitInquiry`(`inquiryType: 렌탈문의`)로 간다.
- [ ] AC-4: 메일 전송이 실패하면 "문의를 보내지 못했어요" 안내가 뜨고 완료 화면으로 넘어가지 않는다.
- [ ] AC-5: 성공하면 완료 화면이 뜨고 `generate_lead`(`form_id: rental_inquiry`, `lead_type: rental`, `inquiry_type: newyear2027`)가 dataLayer에 한 번만 쌓인다. `form_id`가 /rental과 같아 GTM은 바꾸지 않는다. 메일 실패는 `form_error`(`emailjs`), 문의함 저장 실패는 `form_error`(`sanity_save`)로 남고, 이때 `form_id`는 `newyear2027_inquiry`다.
- [ ] AC-6: 떠 있는 "렌탈문의" 버튼은 이 페이지에서만 숨고, 카카오톡 상담은 보인다.
- [ ] AC-7: "기기 상세 스펙 보기", "실제 행사 사진 보기"는 새 탭, "해당 없어요"는 /rental로 간다.
- [x] AC-9: /rental 신년 배너가 2027-03-27 23:59:59에는 보이고 2027-03-28 00:00:00부터는 안 보인다(가짜 시간으로 확인).
- [ ] AC-8: 배포 후 실제 테스트 문의 1건으로 메일과 관리자 문의함을 확인한다.
- [x] AC-10: 기기 사진 2장의 합이 150KB 이하이고, 고해상도 화면에서도 흐려 보이지 않는다.
- [x] AC-11: 이 페이지가 Google Fonts를 불러오지 않고, "WELCOME 2027"은 Gloock으로 나온다.
- [x] AC-12: 처음 직접 입력할 때 `form_start`(`form_id: rental_inquiry`)가 페이지당 한 번만 나간다. `generate_lead`와 같은 `form_id`라 작성 시작에서 접수까지 이어 볼 수 있고, 신년 폼은 페이지 경로로 나눈다.
