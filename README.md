# The Three Letters

**AAA부터 ZZZ까지 17,576개의 3글자 코드 중 하나를 영원히 소유하세요.**

`CAT`, `JFK`, `GG`, 당신의 이니셜 — 이름과 한 줄이 영구히 박힙니다.

## 왜 신박한가

- 공항 코드(JFK, LAX), 이니셜, 단어(CAT, YES, GG)처럼 **인간이 이미 의미를 부여한 토큰**을 선점한다.
- 17,576개의 희소한 자리 — 순서가 없고 오직 **의미·기억하기 쉬움**으로만 경쟁한다.
- 도메인은 비싸고 SNS 핸들은 의미가 묻힌다. 여기는 3글자, 무료, 영구.

## 핵심 메커니즘

`INSERT ... ON CONFLICT DO NOTHING` — 동시에 같은 코드를 두 명이 노려도 단 한 명만 가진다. 복잡한 RPC 없이 PostgreSQL PK가 동시성을 보장한다.

## 로컬 실행

```bash
pnpm install
cp .env.example .env.local
# .env.local에 Supabase 키 입력 (아래 Supabase 세팅 참조)
pnpm dev
```

## Supabase 세팅

1. [supabase.com](https://supabase.com)에서 프로젝트 생성
2. SQL Editor에서 마이그레이션 실행:

```bash
# Supabase CLI 사용
supabase db push
# 또는 SQL Editor에 supabase/migrations/0001_codes.sql 직접 붙여넣기
```

3. `.env.local`에 키 입력:

```
SUPABASE_URL=https://<project-id>.supabase.co
SUPABASE_PUBLISHABLE_KEY=<anon key>
SUPABASE_SECRET_KEY=<service_role key>
SITE_URL=http://localhost:3000
```

## 배포 (Vercel)

1. Vercel 프로젝트에 env 4개 설정: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SITE_URL`
2. `git push` — CI가 빌드 검증, Vercel이 자동 배포

## 기술 스택

- Next.js 16 (App Router, Server Actions)
- Supabase (PostgreSQL + RLS)
- Tailwind CSS v4 + 토스 디자인 시스템
- Vercel Analytics
- Zod (입력 검증)
- Vitest (단위 테스트)
