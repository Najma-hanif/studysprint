"use server";

import { revalidatePath } from "next/cache";
import { getCardBox, setCardBox } from "@/lib/cards";
import { nextBox } from "@/lib/leitner";

export type AnswerResult = { ok: true; box: number } | { ok: false; error: string };

// Reads the current box from the database (never trusts the browser) and saves the new one.
export async function answerCard(
  deckId: string,
  cardId: string,
  correct: boolean,
): Promise<AnswerResult> {
  try {
    const box = await getCardBox(deckId, cardId);
    if (box === null) return { ok: false, error: "This card is not in this deck" };
    const newBox = nextBox(box, correct === true);
    await setCardBox(cardId, newBox);
    revalidatePath(`/decks/${deckId}`);
    return { ok: true, box: newBox };
  } catch (e) {
    console.error("answerCard failed", e);
    return { ok: false, error: "Could not save your answer, please try again" };
  }
}
