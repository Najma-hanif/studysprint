# Ticket 6 (stretch) — Edit and deactivate

**Depends on:** Ticket 5, and only once tickets 1–5 are tested and live
**PRD:** §10 stretch goals

## What to build
- Edit a deck's name and a card's front/back, using the same validation and duplicate rules.
- Deactivate a deck (soft delete) behind an "Are you sure?" step. The deck and its cards disappear from every screen. Cards cannot be deactivated on their own.

## Scope
- Migration: `alter table decks add column is_active boolean not null default true;`
- All deck queries filter `is_active = true`.
- Duplicate-name check: decide whether inactive decks still reserve their names (default: yes, they keep it, because the unique index covers all rows).

## Tests (write first)
- Editing a card to an empty front → "Front is required".
- Renaming a deck to an existing name → gets the `-copyN` suffix.
- Deactivated decks are excluded from the list query result.

## Done when
- Tests, lint and build pass; deactivated decks no longer appear anywhere.
