// Leitner rules from docs/prd.md §4.

export const MIN_BOX = 1;
export const MAX_BOX = 5;

// Correct: up one box (max 5). Wrong: back to box 1.
export function nextBox(box: number, correct: boolean): number {
  return correct ? Math.min(box + 1, MAX_BOX) : MIN_BOX;
}

// How many cards sit in each box: index 0 is box 1, index 4 is box 5.
export function countByBox(cards: { box: number }[]): number[] {
  const counts = Array<number>(MAX_BOX).fill(0);
  for (const { box } of cards) counts[box - 1]++;
  return counts;
}

type Studyable = { box: number; created_at: string };

// Lowest box first; within a box, oldest card first. Returns a new array.
export function studyOrder<T extends Studyable>(cards: T[]): T[] {
  return [...cards].sort(
    (a, b) => a.box - b.box || Date.parse(a.created_at) - Date.parse(b.created_at),
  );
}
