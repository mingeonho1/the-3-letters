# Build Log — The Three Letters

## Decisions

### 2026-06-16 — Supabase 단일 프로젝트 공유

**결정**: `codes` 테이블을 `the_3_letters_codes`로 rename. `SITE_URL` env를 optional로 변경하고 `siteUrl()` 헬퍼 추가(VERCEL_PROJECT_PRODUCTION_URL → localhost 순 자동 분기).
**이유**: Supabase 1개 프로젝트에 여러 MVP를 공유할 때 테이블 충돌 방지. `SITE_URL`을 배포 플랫폼 자동 변수로 대체해 CI/배포 env 관리 단순화.
**트레이드오프**: 테이블명이 길어지나 공유 DB에서의 충돌 방지가 더 중요한 트레이드오프.

### 2026-06-16 — 메모리 기반 rate limit 선택

**결정**: `Map<string, number>`로 코드 기준 30초 rate limit 구현.
**이유**: MVP 단계에서 Upstash Redis 등 외부 의존성 추가 없이 단순하게 구현. 수평 스케일과 서버 재시작 시 초기화 한계가 있으나 초기 트래픽에서 허용 가능한 트레이드오프.
**트레이드오프**: 프로덕션 트래픽이 커지면 외부 스토어로 교체 필요 (Backlog 참조).

### 2026-06-16 — Supabase service_role 클라이언트 단일화

**결정**: `src/lib/db.ts`에서 secret-key 클라이언트 하나만 생성. publishable-key 클라이언트는 만들지 않음.
**이유**: 읽기(getCode, getRecentCodes)도 서버에서만 수행하므로 클라이언트 번들에 Supabase 포함이 불필요. RLS select policy로 공개 읽기는 service_role로도 동작.
**트레이드오프**: 클라이언트 사이드 실시간 구독이 필요해지면 publishable-key 클라이언트 추가 필요.

### 2026-06-16 — OG 이미지 Node runtime 사용

**결정**: `opengraph-image.tsx`에서 edge runtime 미사용, 기본 Node runtime 유지.
**이유**: `@supabase/supabase-js`가 edge runtime을 공식 지원하지 않음. Node에서 실행하면 Supabase 클라이언트를 그대로 재사용 가능.

### 2026-06-16 — ClaimForm 컴포넌트 분리 구조

**결정**: ClaimForm → ClaimFields → CodeInput + ClaimSuccessView 3단계 분리.
**이유**: ESLint max-lines-per-function 80줄 규칙 준수. 각 컴포넌트가 단일 책임을 갖도록 분리.

## Stuck & Solved

- ESLint `@next/next/no-html-link-for-pages` 에러: `<a href>` → `<Link>` 교체로 해결.
- ESLint `max-lines-per-function` 80줄 초과: ClaimForm을 ClaimFields, CodeInput, ClaimSuccessView로 분리.
- actions.ts `claimCode` 40줄 초과: `insertCode` 헬퍼 추출로 해결.

## Backlog

- Rate limit을 Upstash Redis 등 외부 스토어로 교체 (수평 스케일, 서버 재시작 내성).
- IP 기반 rate limit 추가 (`next/headers`로 X-Forwarded-For 추출).
- knip: `prettier` devDependency가 unused로 감지됨 — 실제로는 prettier가 포맷터로 사용되나 knip이 config-only 사용을 미인식. 기존 프로젝트 설정 이슈.
- knip: `postcss`가 unlisted dependency로 감지됨 — postcss.config.mjs에서 직접 import하나 package.json에 명시 없음. 기존 설정 이슈.
- knip: `knip.json`의 `ignoreDependencies`에서 `@tailwindcss/postcss` 제거 힌트 — 기존 설정 이슈.

## Ship

## Retro
