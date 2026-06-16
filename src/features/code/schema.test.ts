import { describe, it, expect } from "vitest";
import { normalizeCode, ClaimInputSchema } from "./schema";

describe("normalizeCode", () => {
  it("소문자를 대문자로 변환한다", () => {
    expect(normalizeCode("cat")).toBe("CAT");
  });

  it("혼합 대소문자를 대문자로 변환한다", () => {
    expect(normalizeCode("Cat")).toBe("CAT");
  });

  it("이미 대문자는 그대로 유지한다", () => {
    expect(normalizeCode("CAT")).toBe("CAT");
  });

  it("앞뒤 공백을 제거한다", () => {
    expect(normalizeCode(" CAT ")).toBe("CAT");
  });
});

describe("ClaimInputSchema", () => {
  it("유효한 입력을 통과시킨다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "cat",
      name: "홍길동",
      message: "이 코드는 내 것.",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.code).toBe("CAT");
    }
  });

  it("2글자 코드를 거부한다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "AB",
      name: "홍길동",
      message: "메시지",
    });
    expect(result.success).toBe(false);
  });

  it("4글자 코드를 거부한다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "ABCD",
      name: "홍길동",
      message: "메시지",
    });
    expect(result.success).toBe(false);
  });

  it("숫자 포함 코드를 거부한다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "A1C",
      name: "홍길동",
      message: "메시지",
    });
    expect(result.success).toBe(false);
  });

  it("이름 25자를 거부한다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "CAT",
      name: "a".repeat(25),
      message: "메시지",
    });
    expect(result.success).toBe(false);
  });

  it("메시지 81자를 거부한다", () => {
    const result = ClaimInputSchema.safeParse({
      code: "CAT",
      name: "홍길동",
      message: "a".repeat(81),
    });
    expect(result.success).toBe(false);
  });
});
