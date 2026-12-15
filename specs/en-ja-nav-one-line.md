# EN·JP 상단 메뉴를 한 줄로

> Status: 🔵 implemented (2026-12-15, 배포 전) · Owner: pickypic · Created: 2026-12-15

## 1. Problem
한국어 사이트를 EN·JP로 바꾸면 데스크톱 상단 메뉴 글자가 "Rental / Inquiry"처럼 두세 줄로 꺾인다. 영어·일본어 메뉴명이 길어서 줄바꿈을 허용해 두었기 때문인데, 자리가 충분한 1440px 이상 화면에서도 꺾인다.

## 2. Scope
**In scope** (`src/components/common/Navbar.astro`, 데스크톱 메뉴만)
- 화면 1280px 이상(xl)에서 EN·JP 메뉴를 한 줄로 고정한다.
- 자리를 맞추려고 1280~1535px에서 메뉴 간격을 16px로, EN 글자를 15px로 줄인다(JP는 기존 14px). 1536px 이상은 기존 크기(16px, 간격 32px).
- SHOP 링크 글자 크기를 다른 메뉴와 맞춘다.

**Out of scope**
- 1024~1279px: 한 줄로 넣으려면 글자가 12px까지 작아져야 해서 지금처럼 줄바꿈을 둔다.
- 한국어 메뉴, 모바일 메뉴, 메뉴 이름 번역

## 3. Acceptance criteria (로컬 측정)
- [x] 1280·1440·1536px에서 EN·JP 메뉴가 한 줄이고 가로 넘침이 없다.
- [x] 로고와 첫 메뉴 사이 간격이 한국어(10px) 이상이다(EN 16px, JP 27px @1280).
- [x] 한국어 메뉴는 그대로다.
- [x] 빌드 통과
