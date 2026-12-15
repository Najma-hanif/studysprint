import { notFound, redirect } from "next/navigation";
import { getDeck, listCards } from "@/lib/cards";
import { studyOrder } from "@/lib/leitner";
import { BackLink } from "../../../ui";
import { StudySession } from "./study-session";

export const dynamic = "force-dynamic";

export default async function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();
  const cards = studyOrder(await listCards(deck.id));
  if (cards.length === 0) redirect(`/decks/${deck.id}`);

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <BackLink href={`/decks/${deck.id}`}>{deck.name}</BackLink>
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Studying {deck.name}</h1>
      </header>
      <StudySession
        deckId={deck.id}
        cards={cards.map(({ id, front, back, box }) => ({ id, front, back, box }))}
      />
    </main>
  );
}
