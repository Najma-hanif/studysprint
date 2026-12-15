"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { answerCard } from "./actions";

type StudyCard = { id: string; front: string; back: string; box: number };

export function StudySession(props: { deckId: string; cards: StudyCard[] }) {
  const { deckId } = props;
  // Cards arrive in study order; keep that order fixed even if the page re-renders.
  const [cards] = useState(props.cards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  if (index >= cards.length) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h2 className="text-2xl font-bold">Session complete</h2>
        <p>
          You got {correctCount} of {cards.length}
        </p>
        <Link href={`/decks/${deckId}`} className="underline">
          Back to deck
        </Link>
      </div>
    );
  }

  const card = cards[index];

  function answer(correct: boolean) {
    setError(undefined);
    startTransition(async () => {
      const result = await answerCard(deckId, card.id, correct);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (correct) setCorrectCount((n) => n + 1);
      setFlipped(false);
      setIndex((i) => i + 1);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-gray-600">
        Card {index + 1} of {cards.length} · Box {card.box}
      </p>
      <button
        type="button"
        onClick={() => setFlipped(true)}
        aria-label={flipped ? "Answer" : "Question, click to show the answer"}
        className="min-h-40 rounded border border-gray-300 p-6 text-left text-xl"
      >
        {flipped ? card.back : card.front}
      </button>
      {!flipped ? (
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className="self-start rounded bg-black px-4 py-2 text-white"
        >
          Show answer
        </button>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(true)}
            className="rounded bg-green-700 px-4 py-2 text-white disabled:opacity-50"
          >
            Got it
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => answer(false)}
            className="rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50"
          >
            Missed it
          </button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
