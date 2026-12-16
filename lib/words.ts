import { chordsFor } from "./keymap";
import type { LayoutId } from "./layouts";
import { SENTENCES_EN } from "./sentences/en";
import { SENTENCES_ES } from "./sentences/es";
import { WORDS_EN } from "./vocab/en";
import { WORDS_ES } from "./vocab/es";

export type Lang = "es" | "en";

export const WORDS: Record<Lang, readonly string[]> = {
  en: WORDS_EN,
  es: WORDS_ES,
};

const SENTENCES: Record<Lang, readonly string[]> = {
  en: SENTENCES_EN,
  es: SENTENCES_ES,
};

const capitalize = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * Random words from the language list. With punctuation: sentences of 4 to 10 words,
 * capitalized, ending in "." and with an occasional ",".
 */
export function generateText(
  lang: Lang,
  count: number,
  punctuation: boolean,
  rng: () => number = Math.random,
): string {
  const list = WORDS[lang];
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    let word = list[Math.floor(rng() * list.length)] ?? "";
    if (word === words.at(-1))
      word = list[(list.indexOf(word) + 1) % list.length] ?? word;
    words.push(word);
  }
  if (!punctuation) return words.join(" ");

  let sentenceStart = 0;
  let sentenceLength = 4 + Math.floor(rng() * 7);
  return words
    .map((word, i) => {
      const pos = i - sentenceStart;
      const last = pos === sentenceLength - 1 || i === words.length - 1;
      let out = pos === 0 ? capitalize(word) : word;
      if (last) {
        out += ".";
        sentenceStart = i + 1;
        sentenceLength = 4 + Math.floor(rng() * 7);
      } else if (pos > 0 && rng() < 0.12) {
        out += ",";
      }
      return out;
    })
    .join(" ");
}

/** Whole random sentences, never the same twice in a row, until there are at least `minWords` words. */
export function generateSentences(
  lang: Lang,
  minWords: number,
  rng: () => number = Math.random,
): string {
  const list = SENTENCES[lang];
  const picked: string[] = [];
  let words = 0;
  while (words < minWords) {
    let sentence = list[Math.floor(rng() * list.length)] ?? "";
    if (sentence === picked.at(-1))
      sentence = list[(list.indexOf(sentence) + 1) % list.length] ?? sentence;
    picked.push(sentence);
    words += sentence.split(" ").length;
  }
  return picked.join(" ");
}

/** Spanish without accents: á → a, ü → u, ñ → n (case kept). */
export const stripAccents = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");

const LOOKALIKES: [RegExp, string][] = [
  [/[“”„«»]/g, '"'],
  [/[‘’‚]/g, "'"],
  [/[—–‒−]/g, "-"],
  [/…/g, "..."],
];

/** Pasted text tidied up: typographic quotes and dashes become plain ones, and line breaks and runs of spaces become one space. */
export function normalizeText(raw: string): string {
  let text = raw.normalize("NFC");
  for (const [from, to] of LOOKALIKES) text = text.replace(from, to);
  return text.replace(/\s+/g, " ").trim();
}

/**
 * Text made typeable on a layout: a char with no keys loses its accent (à → a on every layout,
 * á → a on US) and is dropped if it still has none (¿ outside Spanish keyboards, emoji).
 */
export function fitText(text: string, layout: LayoutId): string {
  return [...text]
    .map((ch) => (chordsFor(ch, layout) ? ch : stripAccents(ch)))
    .filter((ch) => ch.length === 1 && chordsFor(ch, layout))
    .join("")
    .replace(/ +/g, " ")
    .trim();
}
