import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDeck, listCards } from "@/lib/cards";
import { studyOrder } from "@/lib/leitner";
import { StudySession } from "./study-session";

export const dynamic = "force-dynamic";

export default async function StudyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deck = await getDeck(id);
  if (!deck) notFound();
  const cards = studyOrder(await listCards(deck.id));
  if (cards.length === 0) redirect(`/decks/${deck.id}`);

  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6">
      <Link href={`/decks/${deck.id}`} className="text-sm text-gray-600 underline">
        ← {deck.name}
      </Link>
      <h1 className="text-3xl font-bold">Study: {deck.name}</h1>
      <StudySession
        deckId={deck.id}
        cards={cards.map(({ id, front, back, box }) => ({ id, front, back, box }))}
      />
    </main>
  );
}
