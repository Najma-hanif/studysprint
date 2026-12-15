import Link from "next/link";
import { listDecks, type DeckWithCount } from "@/lib/decks";
import { CreateDeckForm } from "./create-deck-form";

export const dynamic = "force-dynamic";

export default async function Home() {
  let decks: DeckWithCount[] = [];
  let loadError = false;
  try {
    decks = await listDecks();
  } catch (e) {
    console.error("listDecks failed", e);
    loadError = true;
  }

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">StudySprint</h1>
        <p className="max-w-prose text-pencil">
          Cards you know come back later. Cards you miss come back first.
        </p>
      </header>

      <CreateDeckForm />

      <section className="flex flex-col gap-3" aria-labelledby="decks-heading">
        <h2 id="decks-heading" className="font-serif text-2xl font-semibold">
          Your decks
        </h2>
        {loadError && (
          <p className="text-error">Decks could not be loaded. Refresh the page to try again.</p>
        )}
        {!loadError && decks.length === 0 && (
          <p className="text-pencil">No decks yet. Name your first one above.</p>
        )}
        <ul className="divide-y divide-line border-y border-line">
          {decks.map((deck) => (
            <li key={deck.id}>
              <Link
                href={`/decks/${deck.id}`}
                className="flex items-baseline justify-between gap-4 py-3.5 hover:text-pen"
              >
                <span className="font-serif text-lg">{deck.name}</span>
                <span className="shrink-0 text-sm text-pencil">
                  {deck.cardCount === 1 ? "1 card" : `${deck.cardCount} cards`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
