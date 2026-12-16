import { describe, expect, it } from "vitest";
import { SENTENCES_EN } from "./en";
import { SENTENCES_ES } from "./es";

const LISTS = [
  {
    lang: "es",
    sentences: SENTENCES_ES,
    allowed: /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ0-9 .,;:¿?¡!"'()-]+$/,
  },
  {
    lang: "en",
    sentences: SENTENCES_EN,
    allowed: /^[a-zA-Z0-9 .,;:?!"'()-]+$/,
  },
] as const;

describe.each(LISTS)("sentences $lang", ({ sentences, allowed }) => {
  it("should have between 170 and 220 entries when loaded", () => {
    expect(sentences.length).toBeGreaterThanOrEqual(170);
    expect(sentences.length).toBeLessThanOrEqual(220);
  });

  it("should have no duplicates when loaded", () => {
    expect(new Set(sentences).size).toBe(sentences.length);
  });

  it("should only use the allowed characters when checked against the regex", () => {
    expect(sentences.filter((s) => !allowed.test(s))).toEqual([]);
  });

  it("should have 4 to 30 words when split on spaces", () => {
    const outOfRange = sentences.filter((s) => {
      const words = s.split(" ").length;
      return words < 4 || words > 30;
    });
    expect(outOfRange).toEqual([]);
  });

  it("should end with . ? or ! when loaded", () => {
    expect(sentences.filter((s) => !/[.?!]$/.test(s))).toEqual([]);
  });

  it("should start with a capital letter or a digit when the opening ¿ or ¡ is skipped", () => {
    expect(sentences.filter((s) => !/^[¿¡"]?[A-ZÁÉÍÓÚÜÑ0-9]/.test(s))).toEqual(
      [],
    );
  });

  it("should have no double, leading or trailing spaces when loaded", () => {
    expect(sentences.filter((s) => s !== s.trim() || s.includes("  "))).toEqual(
      [],
    );
  });
});
