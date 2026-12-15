# EN으로 볼 때 SHOP 메뉴 다시 열기

> Status: 🔵 implemented (2026-12-15, 배포 전) · Owner: pickypic · Created: 2026-12-15

## 1. Problem
해외 판매용 SHOP(`/shop`, pickyglobal.com 쇼핑몰을 iframe으로 보여주는 페이지)은 2026-06-15 커밋 `8010042`에서 메뉴를 항상 숨기도록 바꿨다. 해외 판매를 다시 열기로 했다.

## 2. Scope
**In scope**
1. 한국어 사이트(picky-pic.com)에서 언어를 **EN으로 바꾸면** 상단 메뉴(데스크톱·모바일 줄·햄버거)에 `SHOP` → `/shop`이 보인다. 접속 국가와 관계없다(한국에서도 보임). KO·JP일 때는 숨긴다.
   - `src/i18n/i18n.ts`의 `updateShopVisibility`만 바꾼다. 메뉴 항목은 이미 `Navbar.astro`에 숨김 상태로 있다.
2. 프로젝트 CLAUDE.md의 "pickyglobal.com 연결 금지" 규칙에 이 SHOP 예외를 적는다(대표 결정, 2026-12-15).

**Out of scope**
- `/en`, `/en/...` 영문 랜딩 페이지의 메뉴(지금처럼 SHOP 없음)
- `/shop`의 검색 노출 차단(noindex) — 그대로 둔다
- pickyglobal.com 쪽 문제(아래 위험 참고)

## 3. Acceptance criteria
- [x] AC-1 `/`에서 EN으로 바꾸면 데스크톱 메뉴에 SHOP이 보이고 `/shop`으로 간다.
- [x] AC-2 KO·JP로 바꾸면 다시 숨는다.
- [x] AC-3 `/en` 메뉴에는 SHOP이 없다.
- [x] AC-4 빌드가 통과한다.

## 4. 위험
- 2026-12-15 확인 시 `https://pickyglobal.com`이 연결을 끊는다(http는 200). `/shop`의 iframe은 https 주소라 **쇼핑몰 화면이 비어 보인다**. picky-pic.com은 https라 http 쇼핑몰은 iframe으로 넣을 수 없다. pickyglobal.com 호스팅에서 SSL(인증서)을 고쳐야 SHOP이 실제로 쓸 수 있게 된다.
