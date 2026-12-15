"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { answerCard } from "./actions";
import { BoxStrip, buttonPrimary, buttonQuiet } from "../../../ui";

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
      <div className="index-card flex min-h-64 flex-col justify-center gap-4 py-10 pr-6 pl-16">
        <h2 className="font-serif text-3xl font-semibold">Session complete</h2>
        <p className="text-lg">
          You got {correctCount} of {cards.length}
        </p>
        <Link href={`/decks/${deckId}`} className={`${buttonPrimary} self-start`}>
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
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm text-pencil">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <span className="flex items-center gap-2">
          Box {card.box} <BoxStrip box={card.box} />
        </span>
      </div>

      {/* key remounts the card for each new card, so it never animates through the next answer */}
      <button
        key={card.id}
        type="button"
        onClick={() => setFlipped((f) => !f)}
        data-flipped={flipped}
        aria-label={flipped ? `Answer: ${card.back}. Press to see the question.` : `Question: ${card.front}. Press to see the answer.`}
        className="flip w-full rounded-md text-left"
      >
        <div className="flip-inner">
          <Face label="Question" text={card.front} />
          <Face label="Answer" text={card.back} back />
        </div>
      </button>

      {!flipped ? (
        <button type="button" onClick={() => setFlipped(true)} className={`${buttonQuiet} self-start`}>
          Show answer
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <button type="button" disabled={pending} onClick={() => answer(true)} className={buttonPrimary}>
            Got it
          </button>
          <button type="button" disabled={pending} onClick={() => answer(false)} className={buttonQuiet}>
            Missed it
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

function Face({ label, text, back = false }: { label: string; text: string; back?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`index-card flex min-h-64 flex-col gap-3 pt-3 pr-6 pb-8 pl-16 sm:min-h-72 ${back ? "flip-back" : ""}`}
    >
      <span className="text-sm text-pencil">{label}</span>
      <span className="font-serif text-2xl leading-8 break-words sm:text-3xl sm:leading-8">{text}</span>
    </div>
  );
}
