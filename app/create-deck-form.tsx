"use client";

import { useActionState, useState } from "react";
import { createDeck, type CreateDeckState } from "./actions";
import { validateDeckName } from "@/lib/validation";

export function CreateDeckForm() {
  const [state, formAction, pending] = useActionState<CreateDeckState, FormData>(
    createDeck,
    {},
  );
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  const check = validateDeckName(name);
  const clientError = touched && !check.ok ? check.error : undefined;
  const error = clientError ?? state.error;

  return (
    <form
      action={async (formData) => {
        if (!validateDeckName(String(formData.get("name") ?? "")).ok) {
          setTouched(true);
          return;
        }
        await formAction(formData);
        setName("");
        setTouched(false);
      }}
      noValidate
      className="flex flex-col gap-2"
    >
      <label htmlFor="deck-name" className="font-medium">
        New deck
      </label>
      <div className="flex gap-2">
        <input
          id="deck-name"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setTouched(true);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby="deck-name-error"
          placeholder="e.g. Biology"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Create deck"}
        </button>
      </div>
      <p id="deck-name-error" role="alert" className="min-h-5 text-sm text-red-600">
        {error ?? ""}
      </p>
      {!error && state.savedName && !touched && (
        <p className="text-sm text-green-700">Saved “{state.savedName}”</p>
      )}
    </form>
  );
}
