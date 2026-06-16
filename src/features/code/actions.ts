"use server";

import { db } from "@/lib/db";
import { ClaimInputSchema, CodeSchema } from "./schema";

export type ClaimedCode = {
  code: string;
  name: string;
  message: string;
  createdAt: string;
};

export type ClaimError =
  | "TAKEN"
  | "INVALID_INPUT"
  | "RATE_LIMITED"
  | "DB_ERROR";

type Result<T, E extends string = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

// 메모리 기반 rate limit. 한계: 서버 재시작 시 초기화, 수평 스케일 불가.
// 프로덕션 traffic이 커지면 Upstash Redis 등 외부 스토어로 교체 필요 (Backlog).
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_MS = 30_000;

function isRateLimited(key: string): boolean {
  const lastAt = rateLimitMap.get(key);
  if (lastAt === undefined) return false;
  return Date.now() - lastAt < RATE_LIMIT_MS;
}

function recordRateLimit(key: string): void {
  rateLimitMap.set(key, Date.now());
}

async function insertCode(
  code: string,
  name: string,
  message: string,
): Promise<Result<ClaimedCode, ClaimError>> {
  const { data, error } = await db
    .from("the_3_letters_codes")
    .insert({ code, name, message })
    .select()
    .maybeSingle();

  if (error) {
    // 23505 = unique_violation (PK 충돌 = 이미 소유됨)
    if (error.code === "23505") return { ok: false, error: "TAKEN" };
    console.error("[claimCode] DB error:", error.message);
    return { ok: false, error: "DB_ERROR" };
  }

  if (!data) {
    // maybeSingle()이 null을 반환하는 경우: insert 후 select 결과가 없을 때
    // (23505 외의 경로로 행이 존재하지 않는 예외적 상황)
    return { ok: false, error: "TAKEN" };
  }

  const row = CodeSchema.parse(data);
  return {
    ok: true,
    value: {
      code: row.code,
      name: row.name,
      message: row.message,
      createdAt: row.created_at,
    },
  };
}

export async function claimCode(
  input: unknown,
): Promise<Result<ClaimedCode, ClaimError>> {
  const parsed = ClaimInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "INVALID_INPUT" };

  const { code, name, message } = parsed.data;

  // rate limit은 코드 기준으로 30초. IP 기반이 이상적이나
  // Next.js server action에서 headers() 의존성을 피해 단순하게 유지.
  if (isRateLimited(code)) return { ok: false, error: "RATE_LIMITED" };

  try {
    const result = await insertCode(code, name, message);
    if (result.ok) recordRateLimit(code);
    return result;
  } catch (err) {
    console.error("[claimCode] unexpected error:", err);
    return { ok: false, error: "DB_ERROR" };
  }
}
