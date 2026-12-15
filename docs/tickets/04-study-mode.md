# Ticket 4 — Study mode with Leitner boxes

**Depends on:** Ticket 3
**PRD:** user stories 6, 7 · AC-S1 to AC-S6 · §4 Leitner rules

## What to build
A **Study** button on decks that have cards opens `/decks/[id]/study`: one pass through every card in study order, flip to see the answer, mark Got it / Missed it, then a summary.

## Scope
- `lib/leitner.ts`: `nextBox(box, correct)` and `studyOrder(cards)`, exactly as PRD §4.
- Server action `answerCard(cardId, correct)`: reads the card's box, saves `nextBox(...)`.
- Study page: order computed once at session start; shows front → click/"Show answer" flips to back → Got it / Missed it → next card.
- After the last card: "Session complete — you got X of Y" and a link back to the deck.
- Study button hidden on empty decks.

## Tests (write first)
- Box 2 correct → 3.
- Box 5 correct → 5.
- Box 4 wrong → 1.
- Box 1 wrong → 1.
- `studyOrder` on cards in boxes 3, 1, 2 → box-1 card first, then 2, then 3.
- Same box → oldest `created_at` first.

## Done when
- Tests, lint and build pass.
- Studying a deck updates boxes, visible on the deck page after reload.
