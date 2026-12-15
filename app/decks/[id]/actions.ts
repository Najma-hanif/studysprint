"use server";

import { revalidatePath } from "next/cache";
import { getDeck, insertCard } from "@/lib/cards";
import { validateCard, type CardErrors } from "@/lib/validation";

export type AddCardState = { errors?: CardErrors; formError?: string; saved?: boolean };

export async function addCard(
  deckId: string,
  _prev: AddCardState,
  formData: FormData,
): Promise<AddCardState> {
  // Same rules as the browser form, re-checked because the browser can be bypassed.
  const result = validateCard({
    front: String(formData.get("front") ?? ""),
    back: String(formData.get("back") ?? ""),
  });
  if (!result.ok) return { errors: result.errors };

  try {
    if (!(await getDeck(deckId))) return { formError: "This deck no longer exists" };
    await insertCard(deckId, result.value.front, result.value.back);
    revalidatePath(`/decks/${deckId}`);
    return { saved: true };
  } catch (e) {
    console.error("addCard failed", e);
    return { formError: "Could not save the card, please try again" };
  }
}
