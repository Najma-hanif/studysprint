"use server";

import { revalidatePath } from "next/cache";
import { insertDeck } from "@/lib/decks";
import { validateDeckName } from "@/lib/validation";

export type CreateDeckState = { error?: string; savedName?: string };

export async function createDeck(
  _prev: CreateDeckState,
  formData: FormData,
): Promise<CreateDeckState> {
  // Same rules as the browser form, re-checked here because the browser can be bypassed.
  const result = validateDeckName(String(formData.get("name") ?? ""));
  if (!result.ok) return { error: result.error };

  try {
    const deck = await insertDeck(result.value);
    revalidatePath("/");
    return { savedName: deck.name };
  } catch (e) {
    console.error("createDeck failed", e);
    return { error: "Could not save the deck, please try again" };
  }
}
