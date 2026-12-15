# Ticket 3 — Add cards to a deck

**Depends on:** Ticket 1
**PRD:** user stories 3, 4, 5 · AC-C1 to AC-C5 · AC-V1 to AC-V3 · AC-S1 · §5 card rules

## What to build
Clicking a deck opens `/decks/[id]`: the deck name, its cards (front, back, box), and an "Add card" form.

## Scope
- `validateCard({ front, back })` in `lib/validation.ts`, exactly as PRD §5.
- Server action `addCard(deckId, front, back)`: validates, inserts with box 1. Unknown deck → error.
- Add-card form (client component): runs `validateCard` on submit and shows each message under its field; shows the server's messages too.
- Deck page lists cards oldest first.
- Empty deck shows "Add a card to start studying" (no Study button yet; ticket 4 adds it).
- Deck names in the home list link to the deck page.

## Tests (write first)
- Empty front → "Front is required"; spaces-only back → "Back is required".
- 201-char front → "Front must be 200 characters or less"; 201-char back → "Back must be 200 characters or less"; 200 chars → ok.
- `What does x < 5 && y > "3" mean?` → ok, unchanged.
- `'; drop table cards; --` passes validation unchanged (SQL text is just text; stored via parameterized `supabase-js`).
- Both errors at once are returned together.

## Done when
- Tests, lint and build pass.
- Adding a card shows it in box 1 and it survives a reload; invalid input saves nothing and shows the message.
