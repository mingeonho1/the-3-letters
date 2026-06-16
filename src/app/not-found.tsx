import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "찾을 수 없어요 | The Three Letters",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-screen-sm flex-col items-center justify-center gap-4 px-5 text-center">
      <p className="text-6xl font-bold tracking-tight text-ink">404</p>
      <p className="text-xl font-bold text-ink">이 페이지는 없어요</p>
      <p className="text-base text-ink-sub">주소를 다시 확인해주세요.</p>
      <Link
        href="/"
        className="mt-2 text-sm text-primary transition-colors hover:text-primary-strong"
      >
        홈으로 돌아가기 →
      </Link>
    </main>
  );
}
