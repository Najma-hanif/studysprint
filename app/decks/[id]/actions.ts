"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDeck, insertCard } from "@/lib/cards";
import { deactivateDeck } from "@/lib/decks";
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

export async function deleteDeck(deckId: string): Promise<{ error: string }> {
  try {
    if (!(await getDeck(deckId))) return { error: "This deck no longer exists" };
    await deactivateDeck(deckId);
  } catch (e) {
    console.error("deleteDeck failed", e);
    return { error: "Could not delete the deck, please try again" };
  }
  revalidatePath("/");
  redirect("/");
}
