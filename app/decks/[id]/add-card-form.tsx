"use client";

import { useActionState, useState } from "react";
import { addCard, type AddCardState } from "./actions";
import { validateCard, type CardErrors } from "@/lib/validation";
import { buttonPrimary, errorText, field } from "../../ui";

export function AddCardForm({ deckId }: { deckId: string }) {
  const [state, formAction, pending] = useActionState<AddCardState, FormData>(
    addCard.bind(null, deckId),
    {},
  );
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [clientErrors, setClientErrors] = useState<CardErrors | null>(null);

  const errors = clientErrors ?? state.errors ?? {};

  function recheck(next: { front: string; back: string }) {
    if (clientErrors) {
      const r = validateCard(next);
      setClientErrors(r.ok ? {} : r.errors);
    }
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      action={async (formData) => {
        const r = validateCard({ front, back });
        if (!r.ok) {
          setClientErrors(r.errors);
          return;
        }
        setClientErrors(null);
        await formAction(formData);
        setFront("");
        setBack("");
      }}
    >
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
