import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/db", () => ({
  db: {
    from: vi.fn(),
  },
}));

vi.mock("@/lib/env", () => ({
  env: {
    NODE_ENV: "test",
    SUPABASE_URL: "https://test.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "test",
    SUPABASE_SECRET_KEY: "test",
    SITE_URL: "https://test.example.com",
  },
}));

import { claimCode } from "./actions";
import { db } from "@/lib/db";

const mockFrom = db.from as ReturnType<typeof vi.fn>;

function makeMockChain(result: { data: unknown; error: unknown }) {
  const chain = {
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(result),
  };
  mockFrom.mockReturnValue(chain);
  return chain;
}

describe("claimCode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("빈 코드 첫 차지는 ok:true와 ClaimedCode를 반환한다", async () => {
    makeMockChain({
      data: {
        code: "ABC",
        name: "홍길동",
        message: "내 코드",
        created_at: "2026-06-16T00:00:00Z",
      },
      error: null,
    });

    const result = await claimCode({
      code: "abc",
      name: "홍길동",
      message: "내 코드",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.code).toBe("ABC");
      expect(result.value.name).toBe("홍길동");
    }
  });

  it("이미 소유된 코드 재차지는 TAKEN을 반환한다", async () => {
    makeMockChain({
      data: null,
      error: { code: "23505", message: "duplicate key" },
    });

    const result = await claimCode({
      code: "DOG",
      name: "이름",
      message: "메시지",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("TAKEN");
    }
  });

  it("data null(ON CONFLICT DO NOTHING)은 TAKEN을 반환한다", async () => {
    makeMockChain({ data: null, error: null });

    const result = await claimCode({
      code: "XYZ",
      name: "이름",
      message: "메시지",
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("TAKEN");
    }
  });

  it("잘못된 입력은 INVALID_INPUT을 반환한다", async () => {
    const result = await claimCode({ code: "AB", name: "", message: "" });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("INVALID_INPUT");
    }
  });

  it("같은 코드를 30초 이내 재시도하면 RATE_LIMITED를 반환한다", async () => {
    // 첫 번째 호출은 성공해서 rate limit 기록
    makeMockChain({
      data: {
        code: "RLT",
        name: "테스터",
        message: "테스트",
        created_at: "2026-06-16T00:00:00Z",
      },
      error: null,
    });
    const first = await claimCode({
      code: "RLT",
      name: "테스터",
      message: "테스트",
    });
    expect(first.ok).toBe(true);

    // 두 번째 호출은 30초 이내이므로 RATE_LIMITED
    const second = await claimCode({
      code: "RLT",
      name: "테스터",
      message: "테스트",
    });
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.error).toBe("RATE_LIMITED");
    }
  });
});
