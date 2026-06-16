"use client";

import { useState } from "react";
import type { ClaimedCode } from "../actions";
import type { Code } from "../schema";
import { ClaimForm } from "./ClaimForm";
import { Gallery } from "./Gallery";

type Props = {
  initialCodes: Code[];
};

export function LandingClient({ initialCodes }: Props) {
  const [codes, setCodes] = useState<Code[]>(initialCodes);
  const [highlightCode, setHighlightCode] = useState<string | undefined>();

  function handleClaimSuccess(claimed: ClaimedCode) {
    const newCode: Code = {
      code: claimed.code,
      name: claimed.name,
      message: claimed.message,
      created_at: claimed.createdAt,
    };
    setCodes((prev) => [
      newCode,
      ...prev.filter((c) => c.code !== claimed.code),
    ]);
    setHighlightCode(claimed.code);
  }

  return (
    <div className="flex flex-col gap-10">
      <section className="rounded-2xl bg-surface p-6">
        <h2 className="mb-4 text-lg font-bold text-ink">코드 차지하기</h2>
        <ClaimForm onSuccess={handleClaimSuccess} />
      </section>

      <section>
        <h2 className="mb-4 text-lg font-bold text-ink">최근 차지된 코드</h2>
        <Gallery codes={codes} highlightCode={highlightCode} />
      </section>
    </div>
  );
}
