import { describe, expect, it } from "vitest";
import { chordsFor } from "./keymap";
import { LESSONS } from "./lessons";
import { generateText, WORDS } from "./words";

describe("words", () => {
  it("should have about 200 unique lowercase words when loaded", () => {
    for (const list of Object.values(WORDS)) {
      expect(list.length).toBeGreaterThanOrEqual(190);
      expect(new Set(list).size).toBe(list.length);
      expect(list.every((w) => w === w.toLowerCase())).toBe(true);
    }
  });

  it("should give the requested number of words when generating", () => {
    expect(generateText("en", 25, false).split(" ")).toHaveLength(25);
    expect(generateText("es", 50, true).split(" ")).toHaveLength(50);
  });

  it("should capitalize sentences and end them with a period when punctuation is on", () => {
    const text = generateText("en", 40, true);
    expect(text).toMatch(/^[A-Z]/);
    expect(text).toMatch(/\.$/);
    for (const sentence of text.split(". ").slice(1))
      expect(sentence).toMatch(/^[A-Z]/);
  });
});

describe("keymap", () => {
  it("should map every char of lessons and word lists to keys when looked up", () => {
    const chars = new Set([
      ...LESSONS.join(""),
      ...Object.values(WORDS).flat().join(""),
      " ",
      ",",
      ".",
    ]);
    for (const ch of [...chars, ...[...chars].map((c) => c.toUpperCase())]) {
      expect(chordsFor(ch), ch).toBeDefined();
    }
  });

  it("should use the opposite shift and dead keys when the char needs them", () => {
    expect(chordsFor("a")).toEqual([["KeyA"]]);
    expect(chordsFor("A")).toEqual([["ShiftRight", "KeyA"]]);
    expect(chordsFor("P")).toEqual([["ShiftLeft", "KeyP"]]);
    expect(chordsFor("á")).toEqual([["Quote"], ["KeyA"]]);
    expect(chordsFor("ñ")).toEqual([["ShiftRight", "Backquote"], ["KeyN"]]);
    expect(chordsFor("É")).toEqual([["Quote"], ["ShiftRight", "KeyE"]]);
  });
});
