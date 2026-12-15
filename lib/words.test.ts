import { describe, expect, it } from "vitest";
import { cleanText, generateText, stripAccents, WORDS } from "./words";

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

  it("should drop accents, diaeresis and the ñ tilde when stripping accents", () => {
    expect(stripAccents("Año más pingüino, Ñandú")).toBe(
      "Ano mas pinguino, Nandu",
    );
  });

  it("should turn pasted text into typeable chars when cleaning it", () => {
    expect(cleanText("  “Hola”\n\tmundo—¡sí!…  ")).toBe('"Hola" mundo-sí!...');
    expect(cleanText("l’été à Çà 😀 año")).toBe("l'été a Ca año");
    expect(cleanText("😀\n")).toBe("");
    expect(cleanText("«a» `b` 1−2")).toBe('"a" `b` 1-2');
  });
});
