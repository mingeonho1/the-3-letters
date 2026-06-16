import { db } from "@/lib/db";
import { CodeSchema } from "./schema";
import type { Code } from "./schema";

export async function getCode(code: string): Promise<Code | null> {
  const { data, error } = await db
    .from("the_3_letters_codes")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (error) {
    console.error("[getCode] DB error:", error.message);
    return null;
  }
  if (!data) return null;

  return CodeSchema.parse(data);
}

export async function getRecentCodes(limit = 60): Promise<Code[]> {
  const { data, error } = await db
    .from("the_3_letters_codes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[getRecentCodes] DB error:", error.message);
    return [];
  }
  if (!data) return [];

  return data.map((row) => CodeSchema.parse(row));
}
