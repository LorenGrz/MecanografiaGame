import { describe, expect, it } from "vitest";
import { chordsFor, keysToPress, rowsFor, sameKey } from "./keymap";
import { detectLayout } from "./layouts";
import { lessonKeys } from "./lessons";
import { SENTENCES_EN } from "./sentences/en";
import { SENTENCES_ES } from "./sentences/es";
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
    expect(chordsFor("É")).toEqual([["Quote"], ["ShiftRight", "KeyE"]]);
  });

  it("should light only the N when the char is ñ", () => {
    expect(chordsFor("ñ")).toEqual([["KeyN"]]);
    expect(chordsFor("Ñ")).toEqual([["ShiftLeft", "KeyN"]]);
    expect(keysToPress("año", "a", true)).toEqual(["KeyN"]);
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

  it("should use the Spanish keys when the layout is latam or es", () => {
    expect(chordsFor("ñ", "latam")).toEqual([["Semicolon"]]);
    expect(chordsFor("Ñ", "es")).toEqual([["ShiftLeft", "Semicolon"]]);
    expect(chordsFor("á", "latam")).toEqual([["BracketLeft"], ["KeyA"]]);
    expect(chordsFor("á", "es")).toEqual([["Quote"], ["KeyA"]]);
    expect(chordsFor("ü", "latam")).toEqual([
      ["ShiftLeft", "BracketLeft"],
      ["KeyU"],
    ]);
    expect(chordsFor("¿", "latam")).toEqual([["Equal"]]);
    expect(chordsFor("¿", "es")).toEqual([["ShiftLeft", "Equal"]]);
    expect(chordsFor('"', "latam")).toEqual([["ShiftRight", "Digit2"]]);
    expect(keysToPress("más", "m", false, "es")).toEqual(["Quote"]);
  });

  it("should press space after a dead key when the char is the mark itself", () => {
    expect(chordsFor("'")).toEqual([["Quote"], ["Space"]]);
    expect(chordsFor('"')).toEqual([["ShiftLeft", "Quote"], ["Space"]]);
    expect(keysToPress("o'clock", "o", true)).toEqual(["Space"]);
    expect(chordsFor("'", "us")).toEqual([["Quote"]]);
    expect(chordsFor("'", "latam")).toEqual([["Minus"]]);
  });

  it("should have no accents, ñ or ¿ when the layout is plain US", () => {
    for (const ch of ["á", "ñ", "ü", "¿", "¡"])
      expect(chordsFor(ch, "us"), ch).toBeUndefined();
    expect(chordsFor("¿", "us-intl")).toBeUndefined();
  });

  it("should label the keys with the layout's chars when drawing a keyboard", () => {
    const labels = (layout: "latam" | "us-intl") =>
      rowsFor(layout)
        .flat()
        .map((k) => k.label)
        .join(" ");
    expect(labels("latam")).toContain("ñ");
    expect(labels("us-intl")).not.toContain("ñ");
    expect(sameKey(";", "latam")).toBe("ñ");
    expect(sameKey("/", "es")).toBe("-");
    expect(sameKey("f", "es")).toBe("f");
    expect(lessonKeys(";a", "latam")).toBe("ña");
  });

  it("should tell Spanish keyboards apart when the browser reports its key map", () => {
    expect(
      detectLayout(
        new Map([
          ["Semicolon", "ñ"],
          ["Backslash", "ç"],
        ]),
      ),
    ).toBe("es");
    expect(
      detectLayout(
        new Map([
          ["Semicolon", "ñ"],
          ["Backslash", "}"],
        ]),
      ),
    ).toBe("latam");
    expect(detectLayout(new Map([["Semicolon", ";"]]))).toBeUndefined();
  });

  it("should type every sentence char when the keyboard is spanish or the text english", () => {
    const missing = (text: string, layout: "latam" | "es" | "us") =>
      [...text].filter((ch) => !chordsFor(ch, layout));
    for (const sentence of SENTENCES_ES) {
      expect(missing(sentence, "latam"), sentence).toEqual([]);
      expect(missing(sentence, "es"), sentence).toEqual([]);
    }
    for (const sentence of SENTENCES_EN)
      expect(missing(sentence, "us"), sentence).toEqual([]);
  });
});
