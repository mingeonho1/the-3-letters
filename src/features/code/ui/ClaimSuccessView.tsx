import type { ClaimedCode } from "../actions";

type Props = {
  claimed: ClaimedCode;
};

export function ClaimSuccessView({ claimed }: Props) {
  return (
    <div className="rounded-2xl bg-surface p-6 text-center">
      <p className="text-5xl font-bold tracking-tight text-ink">
        {claimed.code}
      </p>
      <p className="mt-2 text-base text-ink-sub">{claimed.name}</p>
      <p className="text-sm text-ink-weak">{claimed.message}</p>
      <p className="mt-4 text-sm font-medium text-primary">
        이 코드는 이제 영원히 당신 것이에요.
      </p>
    </div>
  );
}
