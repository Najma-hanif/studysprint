import { describe, expect, it } from "vitest";
import { countByBox, nextBox, studyOrder } from "./leitner";

describe("countByBox", () => {
  it("returns five zeros for an empty deck", () => {
    expect(countByBox([])).toEqual([0, 0, 0, 0, 0]);
  });

  it("counts cards in boxes 1, 1, 3, 5 as 2, 0, 1, 0, 1", () => {
    expect(countByBox([{ box: 1 }, { box: 1 }, { box: 3 }, { box: 5 }])).toEqual([2, 0, 1, 0, 1]);
  });
});

describe("nextBox", () => {
  it("moves a card in box 2 answered correctly to box 3", () => {
    expect(nextBox(2, true)).toBe(3);
  });

  it("keeps a card in box 5 answered correctly in box 5", () => {
    expect(nextBox(5, true)).toBe(5);
  });

  it("sends a card in box 4 answered wrong to box 1", () => {
    expect(nextBox(4, false)).toBe(1);
  });

  it("keeps a card in box 1 answered wrong in box 1", () => {
    expect(nextBox(1, false)).toBe(1);
  });
});

describe("studyOrder", () => {
  const card = (id: string, box: number, created_at: string) => ({ id, box, created_at });

  it("shows the box-1 card first given cards in boxes 3, 1, 2", () => {
    const cards = [
      card("c3", 3, "2026-01-01T00:00:00Z"),
      card("c1", 1, "2026-01-02T00:00:00Z"),
      card("c2", 2, "2026-01-03T00:00:00Z"),
    ];
    expect(studyOrder(cards).map((c) => c.id)).toEqual(["c1", "c2", "c3"]);
  });

  it("shows the oldest card first within the same box", () => {
    const cards = [card("new", 1, "2026-02-01T00:00:00Z"), card("old", 1, "2026-01-01T00:00:00Z")];
    expect(studyOrder(cards).map((c) => c.id)).toEqual(["old", "new"]);
  });

  it("does not change the original list", () => {
    const cards = [card("b", 2, "2026-01-01T00:00:00Z"), card("a", 1, "2026-01-01T00:00:00Z")];
    studyOrder(cards);
    expect(cards.map((c) => c.id)).toEqual(["b", "a"]);
  });
});
