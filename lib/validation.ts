// Validation rules from docs/prd.md §5. Shared by the browser form and the server.

export type NameResult = { ok: true; value: string } | { ok: false; error: string };

export const DECK_NAME_MAX = 80;

const ALLOWED_NAME = /^[A-Za-z0-9 _.]+$/;
const HAS_LETTER_OR_DIGIT = /[A-Za-z0-9]/;

export function validateDeckName(raw: string): NameResult {
  const value = raw.trim().replace(/\s+/g, " ");
  if (value === "") return { ok: false, error: "Name is required" };
  if (value.length > DECK_NAME_MAX) {
    return { ok: false, error: `Name must be ${DECK_NAME_MAX} characters or less` };
  }
  if (!ALLOWED_NAME.test(value)) {
    return { ok: false, error: "Name can only contain letters, numbers, spaces, _ and ." };
  }
  if (!HAS_LETTER_OR_DIGIT.test(value)) {
    return { ok: false, error: "Name must contain at least one letter or number" };
  }
  return { ok: true, value };
}

export const CARD_SIDE_MAX = 200;

export type CardInput = { front: string; back: string };
export type CardErrors = { front?: string; back?: string };
export type CardResult = { ok: true; value: CardInput } | { ok: false; errors: CardErrors };

// Count characters the way Postgres char_length does (an emoji is 1, not 2 UTF-16 units).
function charLength(value: string): number {
  return [...value].length;
}

function checkSide(label: "Front" | "Back", value: string): string | undefined {
  if (value === "") return `${label} is required`;
  if (charLength(value) > CARD_SIDE_MAX) return `${label} must be ${CARD_SIDE_MAX} characters or less`;
}

// Cards allow any characters; they are stored via parameterized queries and escaped by React.
export function validateCard(input: CardInput): CardResult {
  const value = { front: input.front.trim(), back: input.back.trim() };
  const errors: CardErrors = {};
  const front = checkSide("Front", value.front);
  const back = checkSide("Back", value.back);
  if (front) errors.front = front;
  if (back) errors.back = back;
  return front || back ? { ok: false, errors } : { ok: true, value };
}

// Duplicate names (case-insensitive) get "-copyN" with the smallest free N.
export function nextAvailableName(name: string, existing: string[]): string {
  const taken = new Set(existing.map((n) => n.toLowerCase()));
  if (!taken.has(name.toLowerCase())) return name;
  let n = 1;
  while (taken.has(`${name}-copy${n}`.toLowerCase())) n++;
  return `${name}-copy${n}`;
}
