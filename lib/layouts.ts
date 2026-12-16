export type LayoutId = "us-intl" | "latam" | "es" | "us";

export type Layout = {
  name: string;
  /** Unshifted and shifted char of each key that differs from US; letters are the same everywhere. */
  keys: Record<string, readonly [string, string]>;
  /** Accented char → [dead key char, base letter]: "á" is typed as ´ then a. */
  dead: Record<string, readonly [string, string]>;
  /** Char typed with AltGr + a letter key, so only that letter lights up. */
  altGr: Record<string, string>;
  /** Dead keys: typed alone they wait for the next key, so the mark itself takes the key and then space. */
  marks: string;
};

const SPANISH_DIGITS = {
  Digit1: ["1", "!"],
  Digit2: ["2", '"'],
  Digit4: ["4", "$"],
  Digit5: ["5", "%"],
  Digit6: ["6", "&"],
  Digit7: ["7", "/"],
  Digit8: ["8", "("],
  Digit9: ["9", ")"],
  Digit0: ["0", "="],
  Minus: ["'", "?"],
  BracketRight: ["+", "*"],
  Semicolon: ["ñ", "Ñ"],
  Comma: [",", ";"],
  Period: [".", ":"],
  Slash: ["-", "_"],
} as const;

const vowels = (acute: string, diaeresis: string) =>
  ({
    á: [acute, "a"],
    é: [acute, "e"],
    í: [acute, "i"],
    ó: [acute, "o"],
    ú: [acute, "u"],
    ü: [diaeresis, "u"],
  }) as const;

export const LAYOUTS: Record<LayoutId, Layout> = {
  "us-intl": {
    name: "intl",
    keys: {},
    dead: vowels("'", '"'),
    altGr: { ñ: "n" },
    marks: "'\"`~^",
  },
  latam: {
    name: "latam",
    keys: {
      ...SPANISH_DIGITS,
      Backquote: ["|", "°"],
      Digit3: ["3", "#"],
      Equal: ["¿", "¡"],
      BracketLeft: ["´", "¨"],
      Backslash: ["}", "]"],
      Quote: ["{", "["],
    },
    dead: vowels("´", "¨"),
    altGr: {},
    marks: "´¨",
  },
  es: {
    name: "españa",
    keys: {
      ...SPANISH_DIGITS,
      Backquote: ["º", "ª"],
      Digit3: ["3", "·"],
      Equal: ["¡", "¿"],
      BracketLeft: ["`", "^"],
      Backslash: ["ç", "Ç"],
      Quote: ["´", "¨"],
    },
    dead: vowels("´", "¨"),
    altGr: {},
    marks: "´¨`^",
  },
  us: { name: "us", keys: {}, dead: {}, altGr: {}, marks: "" },
};

export const LAYOUT_IDS = Object.keys(LAYOUTS) as LayoutId[];

export const isLayout = (v: unknown): v is LayoutId =>
  typeof v === "string" && v in LAYOUTS;

/**
 * Guess from the browser's key map (Chrome's navigator.keyboard.getLayoutMap): a Spanish
 * keyboard has ñ next to l, and Spain's has ç left of enter. US and US-International look the
 * same there, so anything else stays undefined.
 */
export function detectLayout(
  map: ReadonlyMap<string, string>,
): LayoutId | undefined {
  if (map.get("Semicolon") !== "ñ") return undefined;
  return map.get("Backslash") === "ç" ? "es" : "latam";
}
