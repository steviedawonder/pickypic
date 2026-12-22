# 렌탈 문의 폼 개편 (/rental)

> Status: 🔵 implemented — 2026-12-22 운영 배포(PR #51), 실제 문의 확인(AC-9) 대기 · Created: 2026-12-22

## 1. Problem
지금 렌탈 문의 폼은 기기를 글자 목록으로 고르고, 필수 칸이 많아 일정이나 장소가 정해지지 않은 고객이 중간에 그만두기 쉽다. 전환은 완료 창의 확인 버튼(`inquiry-result-confirm`) 클릭으로 세는데, 확인을 누르지 않고 나가면 빠진다.

## 2. Scope
**In scope**
- /rental의 "렌탈 문의" 영역(제목부터 문의하기 버튼, 완료 창까지)을 받은 `rental-form.html`의 디자인·문구·동작으로 바꾼다.
- 기기는 사진 카드로 고르고, 고른 기기별 출력 사진과 (어반 계열) 희망 색상을 보여 준다.
- 클래식피키·레트로피키만 고르면 AI 촬영·퍼스널컬러를 막는다.
- 전송은 개편 전과 같은 곳(EmailJS `service_lo0iveb`/`template_zyud66s` → `pickypic.photobooth@gmail.com`, `/api/sanity` `submitInquiry` → 관리자 문의함 `렌탈문의`), 같은 변수 이름과 형식으로 보낸다.
- 접수 성공 때만 `dataLayer.push({ event: 'inquiry_submit_success', inquiry_form: 'rental' })`를 한 번 보낸다.
- 개편 전 dataLayer 신호(`generate_lead`, `form_error`)와 AI 갤러리 연동(`/rental?ai=1`, 찜한 스타일 → 메일 "AI 스타일:" 줄)은 그대로 둔다.

**Out of scope**
- 상단 메뉴, 자주 묻는 질문, 푸터, 페이지 title·description.
- /en 등 영어·일본어 페이지, EmailJS 템플릿, GTM 설정.
- /newyear2027 (별도 브랜치).

## 2차 수정 (2026-12-22)
- 맨 위는 "RENTAL" 제목과 "포토부스 대여 · 렌탈 문의" 두 줄만 남기고 소개 문구·제품 사진 슬라이드(와 모바일 "제품소개" 버튼)를 지운다.
- 폼 안의 "렌탈 문의" 제목을 지우고 안내 문장 두 줄은 남긴다.
- 폼 폭: PC 최대 720px 가운데 정렬, 휴대폰 양옆 24px. 기기 카드는 PC 3개·휴대폰 2개.
- 방문 경로: 네이버 검색, 구글 검색, 인스타그램, 지인 소개, 유사 서비스 경험 (타업체 이용), 재이용, 기타. "재이용"은 기존 폼과 같은 값으로 보낸다.

## 3차 수정 (2026-12-22): 영어·일본어 번역
- 일본어와 (미국·캐나다 외) 영어 방문자는 같은 `/rental`에서 글자만 바뀐다. 새 폼의 모든 문구·입력 예시·오류 안내·완료 화면에 `rental.form.*` 번역을 넣는다.
- 메일·관리자 저장 값은 언어와 관계없이 한국어로 나간다. 고객이 직접 적은 내용은 그대로다.

## 3. 항목 매핑 (EmailJS 변수)
| 변수 | 개편 후 값 |
|---|---|
| `booth_type` | 고른 기기의 기존 라벨 문구, `, `로 연결 |
| `event_name` | 행사명, 없으면 `미정` |
| `company_name`, `contact_name`, `contact_phone`, `contact_email` | 적은 그대로 |
| `install_location` | `지역 / 설치 주소` (주소 없으면 `주소 미정`) |
| `event_schedule` | 적은 그대로 |
| `removal_schedule` | 적은 내용, 없으면 `미정` |
| `wrapping`, `ai_shooting` | 기존 선택지 문구, 없으면 `미정` (AI 불가 기기만 고르면 `사용 안함`) |
| `visit_route` | 기존 선택지 문구, 기타는 `기타: 적은 내용` |
| `additional_message` | 기존 형식 그대로: 문의 내용 줄 → `AI 촬영:` → (`AI 스타일:`) → `방문경로:`. 문의 내용 자리에 새 항목(희망 색상, 퍼스널컬러, 설치 일정, 기타 경로, 문의 내용)이 줄로 들어간다 |
| `to_email` | `pickypic.photobooth@gmail.com` |

## 4. Acceptance criteria
- [ ] AC-1: /rental에서 메뉴·소개·제품 슬라이드·FAQ·푸터는 그대로이고, 문의 영역만 새 디자인이다.
- [x] AC-2: EmailJS·`/api/sanity`로 가는 요청의 ID, 변수 이름, `additional_message`·`message` 형식이 개편 전과 같다.
- [x] AC-3: 필수 칸이 비면 보내지 않고, `inquiry_submit_success`도 쌓이지 않는다.
- [x] AC-4: 메일 전송 실패나 미연결 때 실패 안내가 뜨고 `inquiry_submit_success`가 쌓이지 않는다.
- [x] AC-5: 성공 때 `inquiry_submit_success`가 정확히 한 번 쌓이고 완료 화면에 `#inquiry-result-confirm` 버튼이 있다.
- [ ] AC-6: 클래식·레트로피키만 고르면 AI 촬영·퍼스널컬러가 막힌다. 기기별 출력 사진과 어반 계열 색상 칸이 나온다.
- [x] AC-7: PC·휴대폰에서 가로로 넘치지 않는다.
- [x] AC-8: `/rental?ai=1`로 오면 AI 촬영 "사용"이 미리 골라진다.
- [x] AC-10: 영어·일본어로 바꾸면 폼에 한글이 남지 않고, 접수 때 메일 값은 한국어 화면과 같다.
- [ ] AC-9: 배포 후 담당자에게 알리고 실제 문의 1건으로 메일 형식과 전환을 확인한다.
