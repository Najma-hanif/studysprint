import Link from "next/link";
import { notFound } from "next/navigation";
import { getDeck, listCards } from "@/lib/cards";
import { countByBox } from "@/lib/leitner";
import { BackLink, BoxCounts, BoxStrip, buttonPrimary } from "../../ui";
import { AddCardForm } from "./add-card-form";
import { DeleteDeck } from "./delete-deck";

export const dynamic = "force-dynamic";

export default async function DeckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();
  const cards = await listCards(deck.id);

  return (
    <main className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <BackLink href="/">All decks</BackLink>
        <h1 className="font-serif text-4xl font-semibold tracking-tight">{deck.name}</h1>
        {cards.length > 0 ? (
          <>
            <Link href={`/decks/${deck.id}/study`} className={`${buttonPrimary} self-start`}>
              Study
            </Link>
            <BoxCounts counts={countByBox(cards)} />
          </>
        ) : (
          <p className="text-pencil">Add a card to start studying</p>
        )}
      </header>

      {cards.length > 0 && (
        <section className="flex flex-col gap-3" aria-labelledby="cards-heading">
          <h2 id="cards-heading" className="font-serif text-2xl font-semibold">
            Cards
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {cards.map((card) => (
              <li key={card.id} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-serif text-lg break-words">{card.front}</p>
                  <p className="break-words text-pencil">{card.back}</p>
                </div>
                <div className="pt-2">
                  <BoxStrip box={card.box} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AddCardForm deckId={deck.id} />

      <DeleteDeck deckId={deck.id} deckName={deck.name} cardCount={cards.length} />
    </main>
  );
}
