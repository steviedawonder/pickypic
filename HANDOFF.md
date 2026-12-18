# PICKYPIC 웹사이트 인수인계

> 작성 2026-12-18. 이 문서는 처음 맡는 사람이 읽는 순서대로 정리했다. 세부 규칙은 `CLAUDE.md`에 있다.

## 0. 가장 먼저 읽을 것
1. **`CLAUDE.md`**: 프로젝트 구조, 환경변수, 관리자(/admin) 구조, API, **실수 방지 규칙**. 이 규칙은 반드시 지킨다.
2. **`specs/`**: 기능별로 왜·무엇을 바꿨는지 적은 기록이다. 관련 기능을 고치기 전에 해당 스펙부터 읽는다.
3. **GitHub PR 목록**: 변경마다 설명과 확인 내역이 남아 있다. 최근 작업은 #41~#49.
4. `SITE_CONTENT_REFERENCE.md`: 페이지별 문구 참고 자료
5. `docs/seo-audit-2026-10.md`: 2026년 10월 SEO 점검 결과

`README.md`는 Astro 기본 템플릿 그대로라 참고하지 않아도 된다.

## 1. 사이트 한눈에 보기
| 항목 | 내용 |
|---|---|
| 주소 | https://picky-pic.com |
| 저장소 | GitHub `steviedawonder/pickypic` (main 브랜치 = 운영) |
| 기술 | Astro(정적 생성) + Tailwind v4, 관리자 화면은 React |
| 배포 | Vercel `picky-pic` 프로젝트. main에 머지하면 자동 배포 |
| 콘텐츠 | Sanity (프로젝트 `7b9lcco4`, 데이터셋 `production`) |
| 관리자 | https://picky-pic.com/admin (비밀번호는 Vercel 환경변수 `ADMIN_PASSWORD`) |
| 언어 | 한국어 페이지는 같은 주소에서 KO/EN/JP 문구를 바꿔 끼운다(`src/i18n/`). `/en/*`는 해외 장비 구매자용 영문 랜딩이다. |

**정적 사이트라 Sanity 데이터를 바꾸면 다시 빌드해야 반영된다.** 관리자 화면에서 저장하면 배포 훅으로 자동 재빌드되고, 1~2분 걸린다.

## 2. 받아야 할 권한 (본인 계정으로 초대받기)
| 서비스 | 용도 | 요청할 권한 |
|---|---|---|
| GitHub `steviedawonder/pickypic` | 코드 | Collaborator (Write) |
| Vercel `picky-pic` | 배포 확인, 환경변수 | Team member |
| Sanity `7b9lcco4` | 콘텐츠 데이터 | Developer 또는 Editor |
| Google Tag Manager / GA4 / Search Console | 트래킹, 색인 | 필요 시 |
| 네이버 서치어드바이저 | 네이버 색인 | 필요 시 |

**비밀값(토큰, 비밀번호, 배포 훅 URL)은 메신저나 문서로 주고받지 않는다.** 필요하면 Vercel 환경변수에서 직접 본다.

**맡지 않는 것**
- `pickyglobal.com`: 별도 쇼핑몰(그누보드, 외부 업체 제작). Cafe24 도메인과 Cloudflare로 운영한다.
- 이 사이트의 `/shop` 메뉴가 iframe으로 보여 주기만 하고, 그 외에는 연결하지 않는다(`CLAUDE.md` 규칙 5).

## 3. 내 PC에서 실행하기
```bash
git clone https://github.com/steviedawonder/pickypic.git
cd pickypic
npm install
cp .env.example .env    # 값 채우기 (아래 참고)
npm run dev             # http://localhost:4321
npm run build           # 배포 전 빌드 확인
```
- **`.env`에는 `SANITY_API_TOKEN`(또는 `SANITY_READ_TOKEN`)만 있어도 된다.** Vercel 환경변수에서 값을 가져온다.
- 데이터셋이 비공개라 토큰이 없으면 블로그·포트폴리오·FAQ 같은 Sanity 데이터가 비어 보인다.
- `.env.example`에 있는 `PUBLIC_*` 항목은 옛날 것이다. 공개 키는 코드에 하드코딩하는 것이 규칙이다(`CLAUDE.md` 참고). 채우지 않아도 된다.
- Node는 최신 LTS면 된다(작성 시점 PC는 v26).

## 4. 작업 방식
1. **main에 직접 올리지 않는다.** `feat/…`, `fix/…` 브랜치에서 작업한다.
2. **화면이나 동작이 바뀌는 작업은 먼저 `specs/<기능>.md`에 적는다.** 문제, 범위, 완료 기준을 쓴다. 기존 스펙 형식을 따른다.
3. **PR을 연다.**
   - Vercel이 미리보기 주소를 PR에 달아 준다.
   - PR 설명에 무엇을 바꿨는지, 어떻게 확인했는지 쓴다.
4. **대표 확인 후 머지한다.** 머지하면 운영에 자동 배포된다.
5. **배포 후 https://picky-pic.com 에서 직접 확인한다.** 로컬에서 된다고 운영에서도 된다는 보장은 없다.
6. **Sanity 데이터를 코드로 바꿨으면 재빌드가 필요하다.** 관리자 화면에서 아무 항목이나 저장하거나, 새 커밋을 배포한다.

Claude Code를 쓰면 이 저장소에서 바로 열면 된다. `CLAUDE.md`와 `specs/`를 읽고 같은 규칙으로 작업한다.

## 5. 자주 하는 일
| 하고 싶은 것 | 어디서 |
|---|---|
| 블로그·포트폴리오·FAQ·팝업·배너 수정 | `/admin` 관리자 화면 (코드 수정 없음) |
| 제품소개서 PDF 교체·추가 | `/admin` › 다운로드 파일. 언어(한국어/English/日本語)와 연결 제품을 고른다. 10MB가 넘으면 웹용으로 줄여서 올린다. |
| 문의 메일 받는 주소 | `/admin` › 사이트 설정 › 이메일 설정. 발송은 EmailJS가 한다. |
| 페이지 문구 번역 | `src/i18n/translations.ts` (ko/en/jp 키) |
| 새 관리자 메뉴 추가 | `CLAUDE.md` › "새 Manager 컴포넌트 추가 시" 체크리스트 |

## 6. 지금 상태와 남은 일 (2026-12-18 기준)
- **다른 제품 외국어 소개서:** 레트로피키만 EN·JP판이 있다. 다른 제품은 언어와 상관없이 한국어판이 나간다. 번역본이 생기면 관리자에서 언어를 골라 올리면 된다(코드 수정 필요 없음).
- **스킨코드 소개서 PDF:**
  - 한국어·일본어판이 대표 PC `Documents` 폴더에 있다. 웹페이지를 캡처한 것이다.
  - 일본어판은 앱 화면 캡처가 한국어로 되어 있다.
  - 일본어 제목 줄바꿈("撮/るだけで")을 다듬어야 한다.
- **데스크톱 메뉴:** 1024~1279px 화면에서는 EN·JP 메뉴가 두 줄로 꺾인다. 1280px 이상은 한 줄이다(`specs/en-ja-nav-one-line.md`).
- **SHOP(iframe):** 쇼핑몰 장바구니·로그인이 iframe 안에서 유지되는지 아직 확인하지 않았다. 쇼핑몰 쿠키에 SameSite 설정이 없어서 유지되지 않을 가능성이 있다.
- **SEO/GEO 리뉴얼:** 2026-12에 사이트 마케팅 최적화 분석을 별도 세션에서 진행했다. 결과 리포트와 스펙 초안이 PR이나 브랜치로 올라와 있는지 먼저 확인한다.
- **정리할 것:**
  - 원격 저장소에 머지가 끝난 옛 브랜치(`chore/…`)가 많이 남아 있다.
  - 대표 PC 작업 폴더에 커밋하지 않은 파일이 있다: `promo-ai-upgrade/`, `specs/sanity-private-dataset.md`.

## 7. 꼭 지킬 것 (요약, 전문은 `CLAUDE.md`)
- **`PUBLIC_` 환경변수를 쓰지 않는다.** 공개 키는 코드에 하드코딩한다.
- **고객정보가 든 Sanity 문서는 `_id`를 `private.`로 시작한다.** 데이터셋을 누구나 읽을 수 있기 때문이다.
- **`siteSettings`에 비밀값을 넣지 않는다.**
- **Vercel 프로젝트를 새로 만들지 않는다.** 저장소는 `picky-pic` 프로젝트에만 연결한다.
- **URL 끝에 슬래시를 붙이지 않는다.** canonical, 사이트맵, 내부 링크 모두 해당한다.
