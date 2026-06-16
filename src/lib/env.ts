import { z } from "zod";

/**
 * env는 여기서 한 번만 검증한다. 다른 모듈은 process.env 대신 이 모듈을 import.
 * CI 더미 env 키와 1:1 (ci.yml 참조).
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  // SITE_URL은 선택적: 없으면 siteUrl()이 VERCEL_PROJECT_PRODUCTION_URL 또는 localhost로 대체한다.
  SITE_URL: z.string().url().optional(),
});

export const env = envSchema.parse(process.env);

/** 절대 URL이 필요할 때(OG metadataBase 등) 사용. 로컬/배포 자동 분기. */
export function siteUrl(): string {
  if (env.SITE_URL) return env.SITE_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
