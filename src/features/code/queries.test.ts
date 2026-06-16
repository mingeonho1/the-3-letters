import { describe, it, expect, vi } from "vitest";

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

import { getRecentCodes } from "./queries";
import { db } from "@/lib/db";

const mockFrom = db.from as ReturnType<typeof vi.fn>;

describe("getRecentCodes", () => {
  it("최신순으로 정렬되어 반환된다", async () => {
    const mockData = [
      {
        code: "CAT",
        name: "홍길동",
        message: "최신",
        created_at: "2026-06-16T02:00:00Z",
      },
      {
        code: "DOG",
        name: "김철수",
        message: "이전",
        created_at: "2026-06-16T01:00:00Z",
      },
      {
        code: "ZZZ",
        name: "이영희",
        message: "가장 이전",
        created_at: "2026-06-16T00:00:00Z",
      },
    ];

    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({ data: mockData, error: null }),
    };
    mockFrom.mockReturnValue(chain);

    const result = await getRecentCodes(3);

    expect(result).toHaveLength(3);
    expect(result[0]?.code).toBe("CAT");
    expect(result[1]?.code).toBe("DOG");
    expect(result[2]?.code).toBe("ZZZ");
    expect(chain.order).toHaveBeenCalledWith("created_at", {
      ascending: false,
    });
  });

  it("DB 에러 시 빈 배열을 반환한다", async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi
        .fn()
        .mockResolvedValue({ data: null, error: { message: "DB error" } }),
    };
    mockFrom.mockReturnValue(chain);

    const result = await getRecentCodes();

    expect(result).toEqual([]);
  });
});
