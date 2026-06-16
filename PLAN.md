# The Three Letters — AAA부터 ZZZ까지 17,576개의 3글자 코드 중 하나를 영구 소유한다

## 한 줄 컨셉

`AAA`부터 `ZZZ`까지, 26 × 26 × 26 = **17,576개의 3글자 코드 중 하나를 영구히 소유한다.** `CAT`, `JFK`, `GG`, 당신 이니셜 — 발음과 의미를 가진 짧은 토큰 하나에 이름과 한 줄이 영원히 박힌다.

## 왜 신박한가 (Million Dollar Homepage / 컨셉1·2와 다른 점)

- MDH = 2D 위치. 컨셉1(순번) = 1D 시간순서. 컨셉2(The RGB) = 연속적 색 속성. The Three Letters = **이산적 기호 조합(발음·의미를 갖는 짧은 문자열)**을 판다.
- 3글자 코드는 공항(JFK, LAX), 이니셜, 단어(CAT, YES, GG), 브랜드 약자처럼 **인간이 이미 의미를 부여한 토큰**이다. 색은 시각/숫자값, 이건 **언어·발음·약어** — 다른 축이다.
- 순번과 달리 순서가 없다(AAA가 BBB보다 앞이라는 가치가 없음). 오직 **의미·기억하기 쉬움**으로만 경쟁한다.
- 17,576개로 컨셉2(16.7M)보다 훨씬 희소 → "좋은 코드 선점" 압력이 강하고 바이럴이 빠르다.

## 문제

사람들은 짧고 의미 있는 토큰(이니셜, 좋아하는 단어)에 애착을 갖지만, 그걸 **공개적으로, 영구히, 단 하나로** 박아둘 가벼운 방법이 없다. 도메인은 비싸고 SNS 핸들은 의미가 묻힌다.

## 타겟

밈/실험 사이트를 즐기는 20~30대 인터넷 헤비유저. 이니셜·좋아하는 단어·브랜드 약자를 선점해 "나 `GG` 먹었다" 스샷을 올리며 노는 사람.

## 핵심 기능 (단 1개)

방문자가 3글자를 입력하고(예 `cat`) "이 코드 차지하기"를 누르면, 서버가 정규화(대문자 `CAT`)한 코드가 비어 있을 때만 이름·메시지와 함께 영구히 배정한다. 이미 주인이 있으면 막힌다. 동시에 같은 코드를 두 명이 노려도 단 한 명만 가진다.

> 공개 함수 계약 (lead 책임):
> `claimCode(input: ClaimInput): Promise<Result<ClaimedCode, ClaimError>>`
> — 정규화된 `[A-Z]{3}` 코드를 `INSERT ... ON CONFLICT DO NOTHING`으로 시도하고, 영향 행 0이면 `TAKEN`을 반환한다.
> `ClaimInput = { code: string; name: string; message: string }`
> `ClaimedCode = { code: string; name: string; message: string; createdAt: string }`
> `ClaimError = "TAKEN" | "INVALID_INPUT" | "RATE_LIMITED" | "DB_ERROR"`

## 화면 (최대 3개)

1. **랜딩 = 갤러리 (`/`)** — "17,576개의 코드. 하나는 당신 것." 히어로 + 최근 차지된 코드 카드 그리드(`CAT · 이름 · 메시지`). 빈/로딩/에러 상태.
2. **차지 화면/시트** — 3글자 입력(대문자 자동 변환), 실시간 "비었음/주인 있음" 표시, 이름·메시지 입력, "이 코드 차지하기" 버튼. 성공 시 내 코드 카드가 갤러리 맨 위에 하이라이트로 등장.
3. **코드 공유 퍼머링크 (`/[code]`)** — 단일 코드를 거대한 글자로 보여주는 자랑/공유용 영구 링크 + OG 이미지. 비어 있으면 "이 코드는 아직 주인이 없습니다 — 차지하기" CTA.

## 데이터 모델 (Supabase, 테이블 1개)

**codes** (영구 소유 기록 — `code` PK 자체가 중복 방지)

- `code text primary key` — CHECK (`code ~ '^[A-Z]{3}$'`)
- `name text not null` (1~24자)
- `message text not null` (1~80자)
- `created_at timestamptz not null default now()`

소유는 단순 INSERT로 처리한다(RPC 불필요):
`insert into codes (code,name,message) values (...) on conflict (code) do nothing` → 반환 행 0이면 `TAKEN`. 동시성·중복을 PK 유니크 제약이 보장한다.

**zod 검증 경계** (`schema.ts`):

- 입력 code는 검증 전 `trim` + 대문자화(`cat` → `CAT`).
- `ClaimInputSchema = z.object({ code: z.string().regex(/^[A-Z]{3}$/), name: z.string().trim().min(1).max(24), message: z.string().trim().min(1).max(80) })` — server action 첫 줄에서 parse.
- `CodeSchema` — DB row를 boundary에서 parse 후 `z.infer`로 타입 파생.
- env: `SUPABASE_URL`(url), `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SITE_URL`(url) — `src/lib/env.ts`에서 1회 검증(키 이름은 CI 더미 env와 1:1).

## 결제 / 소유권 처리 방식 결정

**무료 출시(결제 없음).** 검증 가설은 "사람들이 의미 있는 코드를 영구히 소유하고 싶어하는가"이지 "돈을 내는가"가 아니다. 소유 증명은 공개 갤러리 + 영구 퍼머링크로 성립한다. 실제 PG 연동은 주말 범위 초과 → Non-goals. 남용 방지는 같은 클라이언트 30초당 1회 rate limit. 로그인 없음.

## Non-goals (이번 주에 절대 안 만드는 것)

- 실제 결제(Stripe/토스페이먼츠), 코드 거래·이전·경매
- 로그인/회원가입/계정, 내가 소유한 코드 대시보드
- 가변 길이(2글자/4글자/단어), 숫자·기호 포함 코드
- 발음/의미 자동 추천, 검색 랭킹, 인기 코드 알고리즘
- 차지 취소·수정·삭제(영구 = 불변), 예약/대기
- 비속어 필터링(MVP 범위 밖, 신고 기반 운영자 숨김만 추후 검토)

## 작업 분해 (builder용 체크리스트, 각 2시간 이하)

- [x] **DB 스키마 + RLS** — `supabase/migrations/0001_codes.sql`: codes 테이블(code PK + CHECK), RLS(select=public / insert=secret-key 서버만). 테스트: T1
- [x] **env + supabase 클라이언트 + zod 스키마** — `src/lib/env.ts`(키 1:1 + URL 검증), `src/lib/db.ts`(secret-key 서버 클라이언트), `src/features/code/schema.ts`(code 정규화 + ClaimInputSchema/CodeSchema). 테스트: T2,T3,T4
- [x] **차지 server action** — `src/features/code/actions.ts`: 첫 줄 parse, code 정규화, 30초 rate limit, `on conflict do nothing` → 영향 행 0이면 `TAKEN`. `Result` 반환. 테스트: T5,T6,T7
- [x] **조회 query** — `src/features/code/queries.ts`: `getCode(code)`(단건, 가용 여부), `getRecentCodes(limit=60)`(최신순), 응답 `CodeSchema` parse. 테스트: T8
- [x] **랜딩=갤러리 화면** — `src/app/page.tsx`, `src/features/code/ui/Gallery.tsx`: 히어로 + 코드 카드 그리드 + 4상태. design 스킬 적용.
- [x] **차지 폼 (client leaf)** — `src/features/code/ui/ClaimForm.tsx`: 3글자 입력(대문자 자동) + 실시간 가용표시 + 제출 → 성공 시 갤러리 상단 하이라이트. TAKEN/INVALID/RATE_LIMITED 한국어 복구 문구.
- [x] **코드 공유 퍼머링크 `/[code]` + OG** — `src/app/[code]/page.tsx`, `opengraph-image.tsx`: 거대 글자 카드, 없으면 차지 CTA, OG에 코드 박기. 형식 안 맞는 path는 404. (라우트 충돌 주의: 정적 라우트가 우선되도록 설계)
- [x] **계측 + 출시 마감재** — Vercel Analytics + 이벤트 `code_claimed`, 메타/favicon/OG, not-found. CI 더미 env 키 확인. CI green.

## 테스트 매핑 (vitest — 핵심 로직만)

- T1: (마이그레이션) code CHECK가 `AB`, `ABCD`, `A1C` 등을 거부한다 (스키마 리뷰로 대체 가능)
- T2: code 정규화 — `cat`/`Cat`/`CAT` 모두 `CAT`으로 수렴한다
- T3: 이름 25자/메시지 81자는 ClaimInputSchema가 거부한다
- T4: 2글자/4글자/숫자포함 코드는 거부된다
- T5: 빈 코드 첫 차지는 ok:true와 ClaimedCode를 반환한다
- T6: 이미 소유된 코드 재차지는 TAKEN을 반환한다(throw하지 않음)
- T7: 30초 내 재호출은 RATE_LIMITED를 반환한다
- T8: getRecentCodes는 최신순으로 정렬되어 반환된다

## 마일스톤 (주말)

- **토 오전**: DB 스키마·RLS, env/db/schema, T1~T4 green
- **토 오후**: 차지 action + 조회 query, T5~T8 green (=핵심 도메인 완료)
- **토 저녁**: 랜딩=갤러리 + 차지 폼, 로컬에서 코드 1개 차지 성공
- **일 오전**: `/[code]` 공유 + OG, 4상태 마감, design 점검
- **일 오후**: 계측 + CI 더미 env + 메타/favicon/404, reviewer 검수 → SHIP IT → Vercel 배포 + 모바일 스모크

## 완성(Done)의 정의

1. 빈 3글자 코드를 입력하고 이름+한 줄을 입력하면 갤러리 맨 위에 영구히 박힌다.
2. 같은 코드를 두 탭에서 거의 동시에 차지해도 **한 명만 성공**하고 다른 쪽은 TAKEN을 본다.
3. 새로고침해도 남아 있고, `/<CODE>` 링크로 공유하면 거대 글자 카드 + OG 미리보기가 뜬다.
4. 모바일에서 입력 → 차지 → 성공이 한 화면 흐름으로 동작한다.

## 성공 지표

**차지(claim) 수** — 방문 대비 `code_claimed` 전환율. "사람들이 의미 있는 코드를 영구히 소유하고 싶어하는가"를 검증한다.
