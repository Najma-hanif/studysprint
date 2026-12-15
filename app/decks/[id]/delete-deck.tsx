"use client";

import { useState, useTransition } from "react";
import { deleteDeck } from "./actions";
import { buttonQuiet } from "../../ui";

export function DeleteDeck(props: { deckId: string; deckName: string; cardCount: number }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const cards = props.cardCount === 1 ? "its 1 card" : `its ${props.cardCount} cards`;

  if (!confirming) {
    return (
      <section className="border-t border-line pt-6">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="text-sm text-error underline underline-offset-4"
        >
          Delete deck
        </button>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-6" aria-live="polite">
      <p className="font-bold">
        Delete “{props.deckName}”? It and {cards} will disappear.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteDeck(props.deckId);
              if (result?.error) setError(result.error);
            })
          }
          className="inline-flex items-center justify-center rounded-md bg-error px-5 py-2.5 font-bold text-white disabled:opacity-50"
        >
          {pending ? "Deleting…" : "Yes, delete"}
        </button>
        <button type="button" disabled={pending} onClick={() => setConfirming(false)} className={buttonQuiet}>
          Cancel
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </section>
  );
}
