import Link from "next/link";
import type { Code } from "../schema";

type Props = {
  codes: Code[];
  highlightCode?: string;
};

export function Gallery({ codes, highlightCode }: Props) {
  if (codes.length === 0) {
    return (
      <p className="py-16 text-center text-ink-weak">
        아직 아무도 차지하지 않았어요. 첫 번째가 되세요!
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {codes.map((c) => (
        <Link
          key={c.code}
          href={`/${c.code}`}
          className={`rounded-2xl p-4 transition-colors hover:bg-surface/80 ${
            c.code === highlightCode
              ? "bg-primary/10 ring-2 ring-primary"
              : "bg-surface"
          }`}
        >
          <p className="text-xl font-bold tracking-widest text-ink">{c.code}</p>
          <p className="mt-1 truncate text-sm font-medium text-ink-sub">
            {c.name}
          </p>
          <p className="truncate text-xs text-ink-weak">{c.message}</p>
        </Link>
      ))}
    </div>
  );
}
