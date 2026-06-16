import { NextRequest, NextResponse } from "next/server";
import { getCode } from "@/features/code/queries";
import { normalizeCode } from "@/features/code/schema";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("code") ?? "";
  const code = normalizeCode(raw);

  if (!/^[A-Z]{3}$/.test(code)) {
    return NextResponse.json({ available: false }, { status: 400 });
  }

  const existing = await getCode(code);
  return NextResponse.json({ available: existing === null });
}
