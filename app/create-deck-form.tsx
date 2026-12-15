"use client";

import { useActionState, useState } from "react";
import { createDeck, type CreateDeckState } from "./actions";
import { validateDeckName } from "@/lib/validation";
import { buttonPrimary, errorText, field } from "./ui";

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
      <label htmlFor="deck-name" className="font-bold">
        New deck
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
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
          className={`${field} sm:flex-1`}
        />
        <button type="submit" disabled={pending} className={buttonPrimary}>
          {pending ? "Creating…" : "Create deck"}
        </button>
      </div>
      {error || touched || !state.savedName ? (
        <p id="deck-name-error" role="alert" className={errorText}>
          {error ?? ""}
        </p>
      ) : (
        <p role="status" className="min-h-5 text-sm text-pencil">
          Created “{state.savedName}”
        </p>
      )}
    </form>
  );
}
