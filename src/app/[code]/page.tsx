import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getCode } from "@/features/code/queries";
import { normalizeCode } from "@/features/code/schema";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

type Params = { code: string };

function validateCode(raw: string): string | null {
  const normalized = normalizeCode(raw);
  return /^[A-Z]{3}$/.test(normalized) ? normalized : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { code: rawCode } = await params;
  const code = validateCode(rawCode);
  if (!code) return {};

  const record = await getCode(code);
  const title = record
    ? `${code} — ${record.name} | The Three Letters`
    : `${code} — 아직 주인이 없어요 | The Three Letters`;
  const description = record
    ? `"${record.message}" — ${record.name}이(가) ${code}를 영구 소유 중`
    : `${code} 코드가 비어 있습니다. 지금 차지하세요!`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${env.SITE_URL}/${code}`,
      images: [`/${code}/opengraph-image`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function CodePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { code: rawCode } = await params;
  const code = validateCode(rawCode);

  if (!code) notFound();

  const record = await getCode(code);

  if (!record) {
    return (
      <main className="mx-auto flex min-h-screen max-w-screen-sm flex-col items-center justify-center gap-6 px-5 text-center">
        <p className="text-8xl font-bold tracking-widest text-ink">{code}</p>
        <p className="text-xl font-bold text-ink">아직 주인이 없어요</p>
        <p className="text-base text-ink-sub">
          이 코드를 영구히 차지할 수 있어요.
        </p>
        <Link
          href={`/?code=${code}`}
          className="h-12 rounded-xl bg-primary px-6 font-semibold text-white transition-colors hover:bg-primary-strong"
        >
          {code} 차지하기
        </Link>
      </main>
    );
  }

  const claimedAt = new Date(record.created_at).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="mx-auto flex min-h-screen max-w-screen-sm flex-col items-center justify-center gap-6 px-5 text-center">
      <p className="text-8xl font-bold tracking-widest text-ink">
        {record.code}
      </p>
      <div className="flex flex-col gap-1">
        <p className="text-xl font-bold text-ink">{record.name}</p>
        <p className="text-base leading-relaxed text-ink-sub">
          {record.message}
        </p>
        <p className="mt-2 text-sm text-ink-weak">{claimedAt}부터 영구 소유</p>
      </div>
      <Link
        href="/"
        className="text-sm text-primary transition-colors hover:text-primary-strong"
      >
        나도 3글자 차지하기 →
      </Link>
    </main>
  );
}
