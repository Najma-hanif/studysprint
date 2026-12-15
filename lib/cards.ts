import "server-only";
import { getSupabase } from "./supabase-server";
import type { Deck } from "./decks";

export type Card = { id: string; deck_id: string; front: string; back: string; box: number; created_at: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getDeck(id: string): Promise<Deck | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, created_at")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function listCards(deckId: string): Promise<Card[]> {
  const { data, error } = await getSupabase()
    .from("cards")
    .select("id, deck_id, front, back, box, created_at")
    .eq("deck_id", deckId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

// Returns null unless the card exists AND belongs to the given deck.
export async function getCardBox(deckId: string, cardId: string): Promise<number | null> {
  if (!UUID.test(cardId) || !UUID.test(deckId)) return null;
  const { data, error } = await getSupabase()
    .from("cards")
    .select("box")
    .eq("id", cardId)
    .eq("deck_id", deckId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.box ?? null;
}

export async function setCardBox(cardId: string, box: number): Promise<void> {
  const { error } = await getSupabase().from("cards").update({ box }).eq("id", cardId);
  if (error) throw new Error(error.message);
}

export async function insertCard(deckId: string, front: string, back: string): Promise<Card> {
  const { data, error } = await getSupabase()
    .from("cards")
    .insert({ deck_id: deckId, front, back })
    .select("id, deck_id, front, back, box, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data;
}
