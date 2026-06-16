import type { ClaimError } from "../actions";
import { CodeInput } from "./CodeInput";

const CLAIM_ERROR_MESSAGES: Record<ClaimError, string> = {
  TAKEN: "이미 다른 분이 차지했어요. 다른 코드를 시도해보세요.",
  INVALID_INPUT: "3글자 영문 코드와 이름, 메시지를 확인해주세요.",
  RATE_LIMITED: "30초 후에 다시 시도해주세요.",
  DB_ERROR: "잠시 후 다시 시도해주세요.",
};

type Props = {
  code: string;
  name: string;
  message: string;
  availability: "unknown" | "available" | "taken";
  errorKey: ClaimError | null;
  isSubmitting: boolean;
  onCodeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onMessageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ClaimFields({
  code,
  name,
  message,
  availability,
  errorKey,
  isSubmitting,
  onCodeChange,
  onNameChange,
  onMessageChange,
}: Props) {
  return (
    <>
      <CodeInput
        code={code}
        availability={availability}
        onChange={onCodeChange}
      />

      <div>
        <label
          className="mb-1 block text-sm font-medium text-ink"
          htmlFor="name-input"
        >
          이름 (최대 24자)
        </label>
        <input
          id="name-input"
          type="text"
          value={name}
          onChange={onNameChange}
          placeholder="홍길동"
          maxLength={24}
          className="h-12 w-full rounded-xl border border-border bg-surface px-4 text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <div>
        <label
          className="mb-1 block text-sm font-medium text-ink"
          htmlFor="message-input"
        >
          한 줄 메시지 (최대 80자)
        </label>
        <input
          id="message-input"
          type="text"
          value={message}
          onChange={onMessageChange}
          placeholder="이 코드는 내 것."
          maxLength={80}
          className="h-12 w-full rounded-xl border border-border bg-surface px-4 text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {errorKey && (
        <p className="text-sm text-danger">{CLAIM_ERROR_MESSAGES[errorKey]}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || code.length !== 3}
        className="h-12 rounded-xl bg-primary px-5 font-semibold text-white transition-colors hover:bg-primary-strong active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "차지하는 중..." : "이 코드 차지하기"}
      </button>
    </>
  );
}
