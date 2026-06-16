import { z } from "zod";

/** 입력 code를 정규화한다: trim + 대문자. cat / Cat / " CAT " → "CAT" */
export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export const ClaimInputSchema = z.object({
  code: z
    .string()
    .transform((v) => normalizeCode(v))
    .pipe(z.string().regex(/^[A-Z]{3}$/, "3글자 영문 코드만 입력 가능해요")),
  name: z
    .string()
    .trim()
    .min(1, "이름을 입력해주세요")
    .max(24, "이름은 24자 이내로 입력해주세요"),
  message: z
    .string()
    .trim()
    .min(1, "한 줄 메시지를 입력해주세요")
    .max(80, "메시지는 80자 이내로 입력해주세요"),
});

export const CodeSchema = z.object({
  code: z.string().regex(/^[A-Z]{3}$/),
  name: z.string(),
  message: z.string(),
  created_at: z.string(),
});

export type Code = z.infer<typeof CodeSchema>;
