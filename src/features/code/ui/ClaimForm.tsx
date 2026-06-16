"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { track } from "@vercel/analytics";
import { claimCode } from "../actions";
import type { ClaimedCode, ClaimError } from "../actions";
import { normalizeCode } from "../schema";
import { ClaimSuccessView } from "./ClaimSuccessView";
import { ClaimFields } from "./ClaimFields";

type FormState =
  | { stage: "idle" }
  | { stage: "loading" }
  | { stage: "success"; claimed: ClaimedCode }
  | { stage: "error"; error: ClaimError };

type Props = {
  onSuccess: (claimed: ClaimedCode) => void;
};

export function ClaimForm({ onSuccess }: Props) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState<FormState>({ stage: "idle" });
  const [isPending, startTransition] = useTransition();
  const [availability, setAvailability] = useState<
    "unknown" | "available" | "taken"
  >("unknown");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const checkAvailability = useCallback((rawCode: string) => {
    const normalized = normalizeCode(rawCode);
    if (!/^[A-Z]{3}$/.test(normalized)) {
      setAvailability("unknown");
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/check?code=${encodeURIComponent(normalized)}`,
        );
        if (!res.ok) {
          setAvailability("unknown");
          return;
        }
        const json = (await res.json()) as { available: boolean };
        setAvailability(json.available ? "available" : "taken");
      } catch {
        setAvailability("unknown");
      }
    }, 400);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  function handleCodeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3)
      .toUpperCase();
    setCode(raw);
    setAvailability("unknown");
    checkAvailability(raw);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormState({ stage: "loading" });
    startTransition(async () => {
      const result = await claimCode({ code, name, message });
      if (result.ok) {
        track("code_claimed", { code });
        setFormState({ stage: "success", claimed: result.value });
        onSuccess(result.value);
      } else {
        setFormState({ stage: "error", error: result.error });
      }
    });
  }

  if (formState.stage === "success") {
    return <ClaimSuccessView claimed={formState.claimed} />;
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <ClaimFields
        code={code}
        name={name}
        message={message}
        availability={availability}
        errorKey={formState.stage === "error" ? formState.error : null}
        isSubmitting={formState.stage === "loading" || isPending}
        onCodeChange={handleCodeChange}
        onNameChange={(e) => setName(e.target.value)}
        onMessageChange={(e) => setMessage(e.target.value)}
      />
    </form>
  );
}
