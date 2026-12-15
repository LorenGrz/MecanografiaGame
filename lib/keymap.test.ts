import { describe, expect, it } from "vitest";
import { chordsFor, keysToPress } from "./keymap";
import { LESSONS } from "./lessons";
import { WORDS } from "./words";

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

  it("should ask for backspace when the typed text has a mistake", () => {
    expect(keysToPress("más", "mx", false)).toEqual(["Backspace"]);
    expect(keysToPress("más", "m", false)).toEqual(["Quote"]);
  });

  it("should light the second key when the dead key of an accent was pressed", () => {
    expect(keysToPress("más", "m", true)).toEqual(["KeyA"]);
    expect(keysToPress("fj", "f", true)).toEqual(["KeyJ"]);
    expect(keysToPress("fj", "fj", false)).toEqual([]);
  });
});
