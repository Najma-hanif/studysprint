# Ticket 1 — App skeleton + create and list decks

**Depends on:** nothing
**PRD:** user stories 1, 2, 5 · AC-D1 to AC-D8 · AC-V1 to AC-V3 · §5 deck rules · §6 data model · §7 security

## What to build
A Next.js (App Router, TypeScript) app with Tailwind and Vitest. The home page shows a "Create deck" form and the list of decks, newest first, read from Supabase.

## Scope
- Project setup: Next.js, Tailwind, Vitest, `@supabase/supabase-js`. `npm test`, `npm run lint`, `npm run build` all work.
- `lib/supabase-server.ts`: creates the client from `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Server-only (`import "server-only"` or equivalent); never imported by a client component.
- `lib/validation.ts`: `validateDeckName(raw)` and `nextAvailableName(name, existing)`, exactly as PRD §5.
- Server action `createDeck`: validates, works out the `-copyN` name, inserts. On a unique-index conflict, recomputes and retries once.
- Create-deck form (client component): runs `validateDeckName` as you type/submit and shows the message under the field; shows the server's message if it returns one.
- Deck list on the home page (server component).
- `supabase/schema.sql` with the SQL from PRD §6.

## Tests (write first)
- `validateDeckName`: empty → "Name is required"; spaces only → "Name is required"; 81 chars → "Name must be 80 characters or less"; 80 chars → ok; "Bio<logy" → "Name can only contain letters, numbers, spaces, _ and ."; "..." → "Name must contain at least one letter or number"; "my_deck.v2" → ok; "  Bio    logy  " → "Bio logy".
- `nextAvailableName`: no match → unchanged; "biology" with ["Biology"] → "biology-copy1"; "BIOLOGY" with ["Biology", "biology-copy1"] → "BIOLOGY-copy2".

## Done when
- All tests pass, lint and build pass.
- Locally, creating "Biology" shows it in the list and it survives a reload.
- Invalid names show the right message and save nothing.
- Secret key is not in any client bundle.
