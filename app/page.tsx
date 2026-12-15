import Link from "next/link";
import { listDecks, type Deck } from "@/lib/decks";
import { CreateDeckForm } from "./create-deck-form";

export const dynamic = "force-dynamic";

export default async function Home() {
  let decks: Deck[] = [];
  let loadError = false;
  try {
    decks = await listDecks();
  } catch (e) {
    console.error("listDecks failed", e);
    loadError = true;
  }

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 p-6">
      <h1 className="text-3xl font-bold">StudySprint</h1>
      <CreateDeckForm />
      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Your decks</h2>
        {loadError && <p className="text-red-600">Could not load decks.</p>}
        {!loadError && decks.length === 0 && (
          <p className="text-gray-600">No decks yet. Create your first one above.</p>
        )}
        <ul className="flex flex-col gap-2">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                href={`/decks/${deck.id}`}
                className="block rounded border border-gray-200 px-3 py-2 hover:bg-gray-50"
              >
                {deck.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
