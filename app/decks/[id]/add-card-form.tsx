"use client";

import { useState, useTransition } from "react";
import { addCard, type AddCardState } from "./actions";
import { validateCard, type CardErrors } from "@/lib/validation";
import { buttonPrimary, errorText, field } from "../../ui";

export function AddCardForm({ deckId }: { deckId: string }) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [clientErrors, setClientErrors] = useState<CardErrors | null>(null);
  const [state, setState] = useState<AddCardState>({});
  const [pending, startTransition] = useTransition();

  const errors = clientErrors ?? state.errors ?? {};

  function recheck(next: { front: string; back: string }) {
    setState({}); // an old server message no longer applies once the text changes
    if (clientErrors) {
      const check = validateCard(next);
      setClientErrors(check.ok ? {} : check.errors);
    }
  }

  function submit(formData: FormData) {
    const check = validateCard({ front, back });
    if (!check.ok) {
      setClientErrors(check.errors);
      return;
    }
    setClientErrors(null);
    startTransition(async () => {
      // Wait for the server's answer: keep the text if it was rejected.
      const result = await addCard(deckId, {}, formData);
      setState(result);
      if (result.saved) {
        setFront("");
        setBack("");
      }
    });
  }

  return (
    <form noValidate className="flex flex-col gap-3" action={submit}>
      <h2 className="font-serif text-2xl font-semibold">Add a card</h2>
      <Field
        id="front"
        label="Front (question)"
        value={front}
        error={errors.front}
        onChange={(v) => {
          setFront(v);
          recheck({ front: v, back });
        }}
      />
      <Field
        id="back"
        label="Back (answer)"
        value={back}
        error={errors.back}
        onChange={(v) => {
          setBack(v);
          recheck({ front, back: v });
        }}
      />
      {state.formError && <p role="alert" className="text-sm text-error">{state.formError}</p>}
      <button type="submit" disabled={pending} className={`${buttonPrimary} self-start`}>
        {pending ? "Saving…" : "Add card"}
      </button>
    </form>
  );
}

function Field(props: {
  id: "front" | "back";
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={props.id} className="font-bold">
        {props.label}
      </label>
      <textarea
        id={props.id}
        name={props.id}
        rows={2}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={Boolean(props.error)}
        aria-describedby={`${props.id}-error`}
        className={field}
      />
      <p id={`${props.id}-error`} role="alert" className={errorText}>
        {props.error ?? ""}
      </p>
    </div>
  );
}
