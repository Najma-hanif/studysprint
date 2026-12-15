import { describe, expect, it } from "vitest";
import { nextAvailableName, validateCard, validateDeckName } from "./validation";

describe("validateDeckName", () => {
  it("rejects an empty name", () => {
    expect(validateDeckName("")).toEqual({ ok: false, error: "Name is required" });
  });

  it("rejects a name of only spaces", () => {
    expect(validateDeckName("    ")).toEqual({ ok: false, error: "Name is required" });
  });

  it("rejects an 81-character name", () => {
    expect(validateDeckName("a".repeat(81))).toEqual({
      ok: false,
      error: "Name must be 80 characters or less",
    });
  });

  it("accepts an 80-character name", () => {
    expect(validateDeckName("a".repeat(80))).toEqual({ ok: true, value: "a".repeat(80) });
  });

  it("rejects characters outside letters, numbers, spaces, _ and .", () => {
    expect(validateDeckName("Bio<logy")).toEqual({
      ok: false,
      error: "Name can only contain letters, numbers, spaces, _ and .",
    });
  });

  it("rejects SQL text in a deck name", () => {
    expect(validateDeckName("'; drop table decks; --").ok).toBe(false);
  });

  it("rejects a name made only of _ and .", () => {
    expect(validateDeckName("_ .")).toEqual({
      ok: false,
      error: "Name must contain at least one letter or number",
    });
  });

  it.each(["...", "_"])("rejects %s as having no letter or number", (name) => {
    expect(validateDeckName(name)).toEqual({
      ok: false,
      error: "Name must contain at least one letter or number",
    });
  });

  it("accepts _ and . inside a name", () => {
    expect(validateDeckName("my_deck.v2")).toEqual({ ok: true, value: "my_deck.v2" });
  });

  it("trims and collapses spaces", () => {
    expect(validateDeckName("  Bio    logy  ")).toEqual({ ok: true, value: "Bio logy" });
  });
});

describe("nextAvailableName", () => {
  it("keeps the name when nothing matches", () => {
    expect(nextAvailableName("Biology", ["Chemistry"])).toBe("Biology");
  });

  it("adds -copy1 for a case-insensitive duplicate", () => {
    expect(nextAvailableName("biology", ["Biology"])).toBe("biology-copy1");
  });

  it("picks the next free copy number", () => {
    expect(nextAvailableName("BIOLOGY", ["Biology", "biology-copy1"])).toBe("BIOLOGY-copy2");
  });
});

describe("validateCard", () => {
  it("rejects an empty front with 'Front is required'", () => {
    expect(validateCard({ front: "", back: "Paris" })).toEqual({
      ok: false,
      errors: { front: "Front is required" },
    });
  });

  it("rejects a spaces-only back with 'Back is required'", () => {
    expect(validateCard({ front: "Capital of France?", back: "   " })).toEqual({
      ok: false,
      errors: { back: "Back is required" },
    });
  });

  it("returns both errors together", () => {
    expect(validateCard({ front: "", back: "" })).toEqual({
      ok: false,
      errors: { front: "Front is required", back: "Back is required" },
    });
  });

  it("rejects a 201-character front", () => {
    expect(validateCard({ front: "a".repeat(201), back: "b" })).toEqual({
      ok: false,
      errors: { front: "Front must be 200 characters or less" },
    });
  });

  it("rejects a 201-character back", () => {
    expect(validateCard({ front: "a", back: "b".repeat(201) })).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or less" },
    });
  });

  it("accepts 200 characters on both sides", () => {
    const card = { front: "a".repeat(200), back: "b".repeat(200) };
    expect(validateCard(card)).toEqual({ ok: true, value: card });
  });

  it("allows any characters and trims the ends", () => {
    expect(validateCard({ front: ' What does x < 5 && y > "3" mean? ', back: "x is under 5" })).toEqual({
      ok: true,
      value: { front: 'What does x < 5 && y > "3" mean?', back: "x is under 5" },
    });
  });

  it("counts characters like the database, so 200 emoji are accepted", () => {
    const card = { front: "🧪".repeat(200), back: "ok" };
    expect(validateCard(card)).toEqual({ ok: true, value: card });
  });

  it("rejects 201 emoji on the back", () => {
    expect(validateCard({ front: "q", back: "🧪".repeat(201) })).toEqual({
      ok: false,
      errors: { back: "Back must be 200 characters or less" },
    });
  });

  it("treats SQL text as plain text", () => {
    const card = { front: "'; drop table cards; --", back: "nothing happens" };
    expect(validateCard(card)).toEqual({ ok: true, value: card });
  });
});
