import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

// 서버 전용 — secret-key 클라이언트. 클라이언트 번들에 포함 금지.
// server action / server component에서만 import.
export const db = createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);
