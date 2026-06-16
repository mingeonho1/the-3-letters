import { Suspense } from "react";
import { getRecentCodes } from "@/features/code/queries";
import { LandingClient } from "@/features/code/ui/LandingClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Three Letters — 3글자 코드를 영구 소유하세요",
  description:
    "AAA부터 ZZZ까지 17,576개의 3글자 코드 중 하나를 영원히 차지하세요. 이름과 한 줄이 영구히 박힙니다.",
};

export default async function HomePage() {
  const codes = await getRecentCodes(60);

  return (
    <main className="mx-auto max-w-screen-sm px-5 py-16">
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          3글자. 영원히.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-sub">
          AAA부터 ZZZ까지 17,576개의 코드 중 하나를 영구히 소유하세요.
          <br />
          이름과 한 줄이 영원히 박힙니다.
        </p>
      </header>

      <Suspense fallback={null}>
        <LandingClient initialCodes={codes} />
      </Suspense>
    </main>
  );
}
