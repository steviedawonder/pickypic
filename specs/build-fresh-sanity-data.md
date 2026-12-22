# 빌드 때 Sanity 최신 데이터 읽기

> Status: 🔵 implemented (배포 전) · Created: 2026-12-22

## 1. Problem
관리자에서 저장하면 바로 재빌드가 시작된다. 그런데 미리 만드는 페이지는 Sanity CDN(`useCdn: true`)에서 데이터를 읽는다. CDN이 갱신되기 전에 만들어진 페이지에는 저장 전 값이 들어가고, 다음 빌드까지 남는다.

2026-12-22에 관리자 Head Meta Tags를 비웠을 때 `/about`과 `/ai-personal-color`만 옛 값으로 만들어졌다. 한 번 더 빌드하니 해결됐다. CDN이 원인이라는 것은 이 결과와 코드로 추정한 것이고, 빌드 당시의 CDN 응답을 직접 본 것은 아니다.

## 2. Scope
**In scope**: 미리 만드는 페이지가 쓰는 연결 3곳을 라이브 API로 바꾼다.
- `src/sanity/client.ts`: Vercel 서버에서 실행될 때만 CDN을 쓴다(`VERCEL_REGION`은 런타임에만 있다).
- `src/components/home/PopupBanner.astro`, `src/pages/products/index.astro`: 빌드 때만 실행되므로 항상 라이브 API.

**Out of scope**: 요청마다 그리는 블로그 목록·RSS·사이트맵의 자체 연결. 옛 값을 받아도 다음 요청 때 스스로 갱신된다.

## 3. Acceptance criteria
- [x] AC-1: 빌드 중 Sanity CDN(`apicdn.sanity.io`)으로 나가는 요청이 0건이다.
- [x] AC-2: 빌드 결과 HTML이 수정 전과 같다(데이터가 같을 때).
- [x] AC-3: `VERCEL_REGION`이 있으면 공용 연결이 CDN을 쓴다.
- [ ] AC-4: (배포 후) 관리자에서 저장한 값이 첫 재빌드에 모든 페이지에 반영된다.

## 4. 위험
- 빌드가 CDN 대신 API 요청 한도를 쓴다. 빌드 한 번의 요청 수를 5장에 적는다.
- Rollback: 커밋을 되돌리면 된다.

## 5. 측정 기록
- 2026-12-22 로컬 빌드, 수정 전 → 후: CDN 요청 225 → 0건, 라이브 API 요청 0 → 225건.
- 수정 전·후 HTML은 `/support/*` 9개의 이미지 주소 `?v=<빌드 시각>`만 다르다.
- AC-3은 빌드된 서버 코드에 `Boolean(process.env.VERCEL_REGION)`이 그대로 남아 있는 것으로 확인했다. 배포된 서버에서 CDN을 쓰는지 직접 보지는 않았다. 변수가 없더라도 라이브 API를 쓰므로 값은 정확하다.
