-- codes: 3글자 코드 영구 소유 기록
-- code PK 자체가 중복을 방지하므로 RPC 불필요
create table if not exists the_3_letters_codes (
  code        text        primary key,
  name        text        not null,
  message     text        not null,
  created_at  timestamptz not null default now(),
  constraint code_format    check (code ~ '^[A-Z]{3}$'),
  constraint name_length    check (char_length(name) between 1 and 24),
  constraint message_length check (char_length(message) between 1 and 80)
);

-- RLS 활성화
alter table the_3_letters_codes enable row level security;

-- 읽기: 공개
create policy "public can select the_3_letters_codes"
  on the_3_letters_codes for select
  using (true);

-- 쓰기: service_role(secret-key)은 RLS를 bypass하므로 anon 차단으로 충분.
-- anon/authenticated에 대한 insert policy를 만들지 않음으로써 서버만 쓸 수 있다.
