"use client";

import { useActionState, useState } from "react";
import { addCard, type AddCardState } from "./actions";
import { validateCard, type CardErrors } from "@/lib/validation";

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
      <h2 className="text-xl font-semibold">Add a card</h2>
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
      {state.formError && <p role="alert" className="text-sm text-red-600">{state.formError}</p>}
      <button
        type="submit"
        disabled={pending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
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
      <label htmlFor={props.id} className="font-medium">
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
        className="rounded border border-gray-300 px-3 py-2"
      />
      <p id={`${props.id}-error`} role="alert" className="min-h-5 text-sm text-red-600">
        {props.error ?? ""}
      </p>
    </div>
  );
}
