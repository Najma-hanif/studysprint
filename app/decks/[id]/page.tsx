import Link from "next/link";
import { notFound } from "next/navigation";
import { getDeck, listCards } from "@/lib/cards";
import { AddCardForm } from "./add-card-form";

export const dynamic = "force-dynamic";

export default async function DeckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();
  const cards = await listCards(deck.id);

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-8 p-6">
      <Link href="/" className="text-sm text-gray-600 underline">
        ← All decks
      </Link>
      <h1 className="text-3xl font-bold">{deck.name}</h1>
      {cards.length > 0 && (
        <Link
          href={`/decks/${deck.id}/study`}
          className="self-start rounded bg-black px-4 py-2 text-white"
        >
          Study
        </Link>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold">Cards ({cards.length})</h2>
        {cards.length === 0 ? (
          <p className="text-gray-600">Add a card to start studying</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {cards.map((card) => (
              <li key={card.id} className="rounded border border-gray-200 px-3 py-2">
                <p className="font-medium">{card.front}</p>
                <p className="text-gray-700">{card.back}</p>
                <p className="text-xs text-gray-500">Box {card.box}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AddCardForm deckId={deck.id} />
    </main>
  );
}
