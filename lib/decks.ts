import "server-only";
import { getSupabase } from "./supabase-server";
import { nextAvailableName } from "./validation";

export type Deck = { id: string; name: string; created_at: string };

const UNIQUE_VIOLATION = "23505";

export async function listDecks(): Promise<Deck[]> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("id, name, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

// Escape LIKE wildcards so "_" and "." in names are matched literally.
function likePrefix(name: string) {
  return name.replace(/[\\%_]/g, (c) => `\\${c}`) + "%";
}

async function namesStartingWith(name: string): Promise<string[]> {
  const { data, error } = await getSupabase()
    .from("decks")
    .select("name")
    .ilike("name", likePrefix(name));
  if (error) throw new Error(error.message);
  return data.map((d) => d.name);
}

// Inserts a deck with a validated name, adding "-copyN" if the name is taken.
// Retries once if someone else took the same name at the same moment.
export async function insertDeck(validName: string): Promise<Deck> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const name = nextAvailableName(validName, await namesStartingWith(validName));
    const { data, error } = await getSupabase()
      .from("decks")
      .insert({ name })
      .select("id, name, created_at")
      .single();
    if (!error) return data;
    if (error.code !== UNIQUE_VIOLATION) throw new Error(error.message);
  }
  throw new Error("Could not save the deck, please try again");
}
