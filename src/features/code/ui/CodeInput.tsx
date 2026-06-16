type Props = {
  code: string;
  availability: "unknown" | "available" | "taken";
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export function CodeInput({ code, availability, onChange }: Props) {
  return (
    <div>
      <label
        className="mb-1 block text-sm font-medium text-ink"
        htmlFor="code-input"
      >
        3글자 코드
      </label>
      <div className="relative">
        <input
          id="code-input"
          type="text"
          value={code}
          onChange={onChange}
          placeholder="CAT"
          maxLength={3}
          autoComplete="off"
          spellCheck={false}
          className="h-12 w-full rounded-xl border border-border bg-surface px-4 text-center font-bold tracking-widest text-ink transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {code.length === 3 && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium">
            {availability === "available" && (
              <span className="text-primary">비어 있음</span>
            )}
            {availability === "taken" && (
              <span className="text-danger">주인 있음</span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
