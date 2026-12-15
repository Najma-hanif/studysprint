"use client";

import { useState, useTransition } from "react";
import { createDeck, type CreateDeckState } from "./actions";
import { validateDeckName } from "@/lib/validation";
import { buttonPrimary, errorText, field } from "./ui";

export function CreateDeckForm() {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const [server, setServer] = useState<CreateDeckState>({});
  const [pending, startTransition] = useTransition();

  const nameCheck = validateDeckName(name);
  const error = (touched && !nameCheck.ok ? nameCheck.error : undefined) ?? server.error;

  function submit(formData: FormData) {
    if (!validateDeckName(name).ok) {
      setTouched(true);
      return;
    }
    startTransition(async () => {
      // Wait for the server's answer: only clear the field once the deck is saved.
      const result = await createDeck({}, formData);
      setServer(result);
      if (!result.error) {
        setName("");
        setTouched(false);
      }
    });
  }

  return (
    <form action={submit} noValidate className="flex flex-col gap-2">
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
            setServer({}); // an old server message no longer applies once the name changes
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
      {error || !server.savedName ? (
        <p id="deck-name-error" role="alert" className={errorText}>
          {error ?? ""}
        </p>
      ) : (
        <p role="status" className="min-h-5 text-sm text-pencil">
          Created “{server.savedName}”
        </p>
      )}
    </form>
  );
}
