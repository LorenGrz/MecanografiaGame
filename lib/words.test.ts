import { describe, expect, it } from "vitest";
import type { LayoutId } from "./layouts";
import {
  fitText,
  generateSentences,
  generateText,
  normalizeText,
  stripAccents,
  WORDS,
} from "./words";

const cleanText = (raw: string, layout: LayoutId = "us-intl") =>
  fitText(normalizeText(raw), layout);

describe("words", () => {
  it("should have about 1000 unique lowercase words per language when loaded", () => {
    for (const list of Object.values(WORDS)) {
      expect(list.length).toBeGreaterThanOrEqual(950);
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

  it("should keep only what each keyboard can type when fitting text to a layout", () => {
    const text = "¿Cómo está el pingüino? ¡Año nuevo, Çà!";
    expect(cleanText(text, "us-intl")).toBe(
      "Cómo está el pingüino? Año nuevo, Ca!",
    );
    expect(cleanText(text, "latam")).toBe(
      "¿Cómo está el pingüino? ¡Año nuevo, Ca!",
    );
    expect(cleanText(text, "es")).toBe(
      "¿Cómo está el pingüino? ¡Año nuevo, Ça!",
    );
    expect(cleanText(text, "us")).toBe("Como esta el pinguino? Ano nuevo, Ca!");
  });

  it("should chain whole sentences until reaching the word count when generating sentences", () => {
    let i = 0;
    const rng = () => [0.1, 0.5, 0.9, 0.3][i++ % 4] ?? 0;
    const text = generateSentences("es", 25, rng);
    expect(text.split(" ").length).toBeGreaterThanOrEqual(25);
    expect(text).toMatch(/[.?!]$/);
  });

  it("should never repeat a sentence right after itself when the random pick repeats", () => {
    const text = generateSentences("en", 40, () => 0);
    const first = text.slice(0, text.search(/[.?!] /) + 1);
    expect(text.startsWith(`${first} ${first}`)).toBe(false);
  });
});
