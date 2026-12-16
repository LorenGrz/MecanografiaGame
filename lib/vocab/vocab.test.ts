import { describe, expect, it } from "vitest";
import { WORDS_EN } from "./en";
import { WORDS_ES } from "./es";

const LISTS = [
  { lang: "es", words: WORDS_ES, allowed: /^[a-záéíóúüñ]+$/ },
  { lang: "en", words: WORDS_EN, allowed: /^[a-z]+$/ },
] as const;

describe.each(LISTS)("vocab $lang", ({ words, allowed }) => {
  it("should have between 950 and 1050 entries when loaded", () => {
    expect(words.length).toBeGreaterThanOrEqual(950);
    expect(words.length).toBeLessThanOrEqual(1050);
  });

  it("should have no duplicates when loaded", () => {
    expect(new Set(words).size).toBe(words.length);
  });

  it("should only hold single lowercase words when checked against the allowed letters", () => {
    expect(words.filter((w) => !allowed.test(w))).toEqual([]);
  });
});
