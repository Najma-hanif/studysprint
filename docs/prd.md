# StudySprint — Product Requirements Document

## 1. Problem and users

Students preparing for tests need a quick way to memorise facts without an account or a paid app. StudySprint lets anyone create a deck of flashcards (question on the front, answer on the back) and study it with the Leitner box method: cards you know come up later, cards you miss come up first next time. The MVP is deliberately tiny so it can be built, tested and deployed in about two hours.

**Primary user:** a student studying alone on a laptop or phone.

## 2. User stories

1. As a student, I can create a deck by giving it a name.
2. As a student, I can see the list of all decks.
3. As a student, I can open a deck and see its cards.
4. As a student, I can add a card (front and back) to a deck.
5. As a student, I see a clear message when what I typed is not allowed, before and after I submit.
6. As a student, I can study a deck: see a card's front, flip it to see the back, and mark it "Got it" or "Missed it".
7. As a student, I see a summary when I have gone through every card in the deck.

## 3. Acceptance criteria

### Decks
- AC-D1: Entering "Biology" and clicking **Create deck** adds "Biology" to the deck list, and it is still there after a page reload.
- AC-D2: Submitting an empty name, or a name of only spaces, shows "Name is required" and nothing is saved.
- AC-D3: Submitting an 81-character name shows "Name must be 80 characters or less" and nothing is saved. An 80-character name is saved.
- AC-D4: Submitting "Bio<logy" (or any character other than A–Z, a–z, 0–9, space, `_`, `.`) shows "Name can only contain letters, numbers, spaces, _ and ." and nothing is saved.
- AC-D5: Submitting "_", "...", or "_ ." shows "Name must contain at least one letter or number" and nothing is saved. "my_deck.v2" is saved.
- AC-D6: "  Bio    logy  " is saved as "Bio logy" (start/end trimmed, inner runs of spaces collapsed to one).
- AC-D7: If "Biology" exists, creating "biology" saves "biology-copy1". Creating "BIOLOGY" next saves "BIOLOGY-copy2".
- AC-D8: The deck list shows decks newest first.

### Cards
- AC-C1: On a deck page, entering a front and back and clicking **Add card** shows the card in that deck's card list, in box 1, and it is still there after reload.
- AC-C2: An empty or spaces-only front shows "Front is required"; an empty or spaces-only back shows "Back is required". Nothing is saved.
- AC-C3: A 201-character front shows "Front must be 200 characters or less"; a 201-character back shows "Back must be 200 characters or less". A 200-character value is saved.
- AC-C4: Any characters are allowed on cards, e.g. `What does x < 5 && y > "3" mean?` is saved and displayed exactly as typed.
- AC-C5: A card whose front is `'; drop table cards; --` is saved as plain text and the `cards` table still exists (SQL injection test).

### Validation in both places
- AC-V1: Every rule above shows its message in the browser next to the field, without a round trip, before submit.
- AC-V2: The server re-runs the same rules and returns the same message if the browser check is bypassed (e.g. calling the server action directly).
- AC-V3: The browser and the server import the same validation functions.

### Study mode
- AC-S1: A deck with no cards shows "Add a card to start studying" and no **Study** button.
- AC-S2: A deck with cards shows a **Study** button. Clicking it shows the front of the first card in study order.
- AC-S3: Clicking the card (or **Show answer**) flips it to show the back, plus **Got it** and **Missed it** buttons.
- AC-S4: **Got it** / **Missed it** saves the card's new box (see Leitner rules) and shows the next card's front.
- AC-S5: After the last card, the screen shows "Session complete — you got X of Y" and a link back to the deck.
- AC-S6: Reloading after a session shows the cards' updated boxes on the deck page.

## 4. Leitner rules (exact)

- There are exactly 5 boxes, numbered 1 to 5.
- A new card starts in box 1.
- **Correct ("Got it")**: new box = min(current box + 1, 5). A card in box 5 stays in box 5.
- **Wrong ("Missed it")**: new box = 1, whatever box it was in.
- **Study order**: a session shows every card in the deck exactly once, sorted by box ascending (box 1 first). Cards in the same box are sorted by `created_at` ascending (oldest first).
- The order is computed once when the session starts; answering a card does not reshuffle the rest of that session.
- There are no due dates. "Comes back less often" means higher-box cards appear later in each session.

## 5. Validation rules (exact)

Applied in this order; the first failure is the message shown.

**Deck name** (`validateDeckName(raw)`):
1. Normalise: trim start and end, collapse any run of whitespace inside to a single space.
2. Empty after normalising → "Name is required".
3. Longer than 80 characters → "Name must be 80 characters or less".
4. Contains any character other than `A–Z a–z 0–9`, space, `_`, `.` → "Name can only contain letters, numbers, spaces, _ and .".
5. Contains no letter or digit → "Name must contain at least one letter or number".

**Duplicate deck names** (`nextAvailableName(name, existingNames)`, server only):
- Comparison is case-insensitive.
- If no existing deck matches, save the name as typed (normalised).
- Otherwise save `<name>-copyN`, where N is the smallest number ≥ 1 that makes it unique (case-insensitive). The `-` comes from the app, so it is exempt from rule 4.
- Stored names are at most 95 characters (80 + room for the suffix).

**Card** (`validateCard({ front, back })`):
1. Trim start and end of each field.
2. Empty front → "Front is required"; empty back → "Back is required".
3. Longer than 200 characters → "Front must be 200 characters or less" / "Back must be 200 characters or less". Characters are counted like Postgres `char_length` (an emoji counts as 1).
4. No character restrictions.

## 6. Data model (Supabase Postgres)

```sql
create table decks (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 95),
  created_at timestamptz not null default now()
);
create unique index decks_name_lower_key on decks (lower(name));

create table cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references decks(id) on delete cascade,
  front text not null check (char_length(front) between 1 and 200),
  back text not null check (char_length(back) between 1 and 200),
  box int not null default 1 check (box between 1 and 5),
  created_at timestamptz not null default now()
);

alter table decks enable row level security;
alter table cards enable row level security;

-- added with the "delete a deck" stretch goal (soft delete)
alter table decks add column is_active boolean not null default true;
```

The unique index guarantees no duplicate names even if two people save at the same moment; if an insert hits it, the server recomputes the suffix and retries once.

## 7. Security

- All database access happens in server code (server actions / route handlers) using `SUPABASE_SECRET_KEY`. The key never reaches the browser.
- RLS is on with no policies, so the browser cannot read or write tables directly.
- All queries go through `supabase-js`, which sends user text as parameters, never as SQL. AC-C5 tests this.
- React escapes all displayed text, so card content cannot inject HTML or scripts.
- `.env*` files are git-ignored; production secrets live in Vercel environment variables.

## 8. Test seams

All logic tests go through these pure functions (no database, no UI):

| Module | Function | Purpose |
|---|---|---|
| `lib/leitner.ts` | `nextBox(box, correct)` | New box after an answer |
| `lib/leitner.ts` | `studyOrder(cards)` | Sorted list for a session |
| `lib/validation.ts` | `validateDeckName(raw)` | Returns `{ ok: true, value }` or `{ ok: false, error }` |
| `lib/validation.ts` | `validateCard({ front, back })` | Returns `{ ok: true, value }` or `{ ok: false, errors }` |
| `lib/validation.ts` | `nextAvailableName(name, existing)` | Applies the `-copyN` suffix |

## 9. Out of scope

- Login, accounts, or sharing between users
- Editing or deleting/deactivating decks or cards (see stretch goals)
- Images, rich text, import/export
- Statistics pages, charts, streaks, reminders
- Typed answers / answer checking
- Due dates or time-based scheduling
- Any paid service or API key other than Supabase

## 10. Stretch goals (only after the core app is tested and live)

- Edit a deck's name and a card's front/back (same validation rules). *Not built.*
- ✅ Deactivate a deck: a soft delete (`is_active = false`) behind an "Are you sure?" step; the deck and its cards disappear from all screens. Cards cannot be deactivated individually. A deactivated deck's name stays reserved.
- ✅ Show how many cards are in each box, per deck (`countByBox`, shown on the deck page).
- ✅ GitHub Action running `npm test` and `npm run lint` on every push (`.github/workflows/test.yml`).
- ✅ Code review with `/mattpocock-skills:code-review`, findings fixed.

## 11. Small additions made during the build

Found by code review (`/mattpocock-skills:code-review`) as beyond the original criteria; kept because they help without adding scope:
- The home deck list shows each deck's card count ("2 cards").
- Study mode shows "Card X of Y" and the current box as five squares (the box strip, also on the deck page).
- After creating a deck, a short "Created “Name”" confirmation appears under the field.
- Clicking the study card again flips it back to the question.
- "Got it" / "Missed it" only accept a card that belongs to the deck being studied.

## 12. Known limitations

- No login: everyone who opens the site sees and adds to the same decks.
- Supabase free projects pause after inactivity and must be restored from the dashboard.
