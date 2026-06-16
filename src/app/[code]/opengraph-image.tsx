import { ImageResponse } from "next/og";
import { getCode } from "@/features/code/queries";
import { normalizeCode } from "@/features/code/schema";

// Node runtime — @supabase/supabase-js가 edge를 지원하지 않으므로 기본 Node 사용
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = { params: Promise<{ code: string }> };

export default async function OgImage({ params }: Props) {
  const { code: rawCode } = await params;
  const code = normalizeCode(rawCode);
  const isValid = /^[A-Z]{3}$/.test(code);

  const record = isValid ? await getCode(code) : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#FFFFFF",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 200,
          fontWeight: 900,
          letterSpacing: "0.1em",
          color: "#191F28",
          lineHeight: 1,
        }}
      >
        {isValid ? code : "???"}
      </div>
      {record ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            marginTop: 24,
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 700, color: "#191F28" }}>
            {record.name}
          </div>
          <div style={{ fontSize: 24, color: "#4E5968" }}>{record.message}</div>
        </div>
      ) : (
        <div style={{ fontSize: 28, color: "#8B95A1", marginTop: 24 }}>
          아직 주인이 없어요 — 지금 차지하세요
        </div>
      )}
      <div style={{ fontSize: 20, color: "#8B95A1", marginTop: 32 }}>
        The Three Letters
      </div>
    </div>,
    { ...size },
  );
}
