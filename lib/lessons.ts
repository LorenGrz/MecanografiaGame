import { sameKey } from "./keymap";
import type { LayoutId } from "./layouts";

const HOME = ";adfghjkls";
const TOP = "eiopqrtuwy";
const BOTTOM = ",./bcmnvxz";
const LETTERS = "abcdefghijklmnopqrstuvwxyz,./;";
const DIGITS = "0123456789";

/** Key set of each lesson, in order. Same progression as the classic row-by-row course: home, top, bottom, numbers, review. */
export const LESSONS: readonly string[] = [
  // 1 · fila base
  "fj",
  "dk",
  "ls",
  ";a",
  "dfjk",
  ";als",
  ";adfjkls",
  "gh",
  "fghj",
  HOME,
  // 2 · fila superior
  "ru",
  "ei",
  "ow",
  "pq",
  "eiru",
  "opqw",
  "eiopqruw",
  "ty",
  "rtuy",
  TOP,
  // 3 · base + superior
  "fjru",
  "ghty",
  "fghjrtuy",
  "eiopqruw",
  ";adfjkls",
  ";adefijklopqrsuw",
  "fghjrtuy",
  HOME + TOP,
  // 4 · fila inferior
  "mv",
  ",c",
  ".x",
  "/z",
  ",cmv",
  "./xz",
  ",./cmvxz",
  "bn",
  "bmnv",
  BOTTOM,
  // 5 · base + inferior
  "fjmv",
  "bghn",
  "bfghjmnv",
  ";adfjkls",
  ",./cmvxz",
  ",./;acdfjklmsvxz",
  "bfghjmnv",
  HOME + BOTTOM,
  // 6 · por dedos
  "fjmruv",
  "bghnty",
  "bfghjmnrtuvy",
  ",cdeik",
  ",cdefijkmruv",
  ",bcdefghijkmnrtuvy",
  ".loswx",
  "/;apqz",
  "./;alopqswxz",
  "bfghjmnrtuvy",
  "./;alopqswxz",
  LETTERS,
  // 7 · números
  "67",
  "58",
  "5678",
  "349",
  "012",
  "012349",
  "5678",
  "012349",
  DIGITS,
  // 8 · repaso
  HOME,
  TOP,
  HOME + TOP,
  BOTTOM,
  HOME + BOTTOM,
  LETTERS,
  DIGITS,
  DIGITS + HOME,
  LETTERS + DIGITS,
].map((keys) => [...new Set(keys)].sort().join(""));

/** First lesson index of each part. */
export const PART_STARTS = [0, 10, 20, 28, 38, 46, 58, 67] as const;

const LESSON_LENGTH = 67;

const pick = <T>(items: readonly T[], rng: () => number): T =>
  items[Math.floor(rng() * items.length)] as T;

/** Random "words" of 1 to 5 keys from the lesson's set, about 67 chars in total. */
export function generateLesson(
  keys: string,
  rng: () => number = Math.random,
): string {
  const chars = [...keys];
  const words: string[] = [];
  let length = -1;
  while (length < LESSON_LENGTH - 4) {
    const size = 1 + Math.floor(rng() * 5);
    const word = Array.from({ length: size }, () => pick(chars, rng)).join("");
    words.push(word);
    length += word.length + 1;
  }
  return words.join(" ");
}

/** A lesson's keys on a layout: the same physical keys with that layout's chars (";" is "ñ" on Spanish keyboards). */
export const lessonKeys = (keys: string, layout: LayoutId): string =>
  [...keys].map((ch) => sameKey(ch, layout)).join("");
