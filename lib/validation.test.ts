import { describe, expect, it } from "vitest";
import { nextAvailableName, validateDeckName } from "./validation";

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
