import { LAYOUT_IDS, LAYOUTS, type LayoutId } from "./layouts";

/** Fingers: left pinky..index (L5..L2), thumb (T), right index..pinky (R2..R5). */
export type Finger =
  "L5" | "L4" | "L3" | "L2" | "T" | "R2" | "R3" | "R4" | "R5";

export type Key = {
  code: string;
  label: string;
  shifted?: string;
  finger: Finger;
  width?: number;
};

const k = (
  code: string,
  label: string,
  shifted: string | undefined,
  finger: Finger,
  width?: number,
): Key => ({
  code,
  label,
  shifted,
  finger,
  width,
});

const letter = (ch: string, finger: Finger): Key =>
  k(`Key${ch.toUpperCase()}`, ch, ch.toUpperCase(), finger);

/** US ANSI layout (the physical layout of "English International"). */
export const ROWS: readonly (readonly Key[])[] = [
  [
    k("Backquote", "`", "~", "L5"),
    k("Digit1", "1", "!", "L5"),
    k("Digit2", "2", "@", "L4"),
    k("Digit3", "3", "#", "L3"),
    k("Digit4", "4", "$", "L2"),
    k("Digit5", "5", "%", "L2"),
    k("Digit6", "6", "^", "R2"),
    k("Digit7", "7", "&", "R2"),
    k("Digit8", "8", "*", "R3"),
    k("Digit9", "9", "(", "R4"),
    k("Digit0", "0", ")", "R5"),
    k("Minus", "-", "_", "R5"),
    k("Equal", "=", "+", "R5"),
    k("Backspace", "⌫", undefined, "R5", 2),
  ],
  [
    k("Tab", "tab", undefined, "L5", 1.5),
    letter("q", "L5"),
    letter("w", "L4"),
    letter("e", "L3"),
    letter("r", "L2"),
    letter("t", "L2"),
    letter("y", "R2"),
    letter("u", "R2"),
    letter("i", "R3"),
    letter("o", "R4"),
    letter("p", "R5"),
    k("BracketLeft", "[", "{", "R5"),
    k("BracketRight", "]", "}", "R5"),
    k("Backslash", "\\", "|", "R5", 1.5),
  ],
  [
    k("CapsLock", "caps", undefined, "L5", 1.75),
    letter("a", "L5"),
    letter("s", "L4"),
    letter("d", "L3"),
    letter("f", "L2"),
    letter("g", "L2"),
    letter("h", "R2"),
    letter("j", "R2"),
    letter("k", "R3"),
    letter("l", "R4"),
    k("Semicolon", ";", ":", "R5"),
    k("Quote", "'", '"', "R5"),
    k("Enter", "enter", undefined, "R5", 2.25),
  ],
  [
    k("ShiftLeft", "shift", undefined, "L5", 2.25),
    letter("z", "L5"),
    letter("x", "L4"),
    letter("c", "L3"),
    letter("v", "L2"),
    letter("b", "L2"),
    letter("n", "R2"),
    letter("m", "R2"),
    k("Comma", ",", "<", "R3"),
    k("Period", ".", ">", "R4"),
    k("Slash", "/", "?", "R5"),
    k("ShiftRight", "shift", undefined, "R5", 2.75),
  ],
  [k("Space", "", undefined, "T", 6.25)],
];

const KEYS = new Map(ROWS.flat().map((key) => [key.code, key]));

export const fingerOf = (code: string): Finger | undefined =>
  KEYS.get(code)?.finger;

/** Shift is pressed with the hand that does not type the key. */
const shiftFor = (key: Key) =>
  key.finger.startsWith("L") ? "ShiftRight" : "ShiftLeft";

/** The same physical keys with the chars of a layout. */
function build(layout: LayoutId) {
  const { keys } = LAYOUTS[layout];
  const rows = ROWS.map((row) =>
    row.map((key) => {
      const own = keys[key.code];
      return own ? { ...key, label: own[0], shifted: own[1] } : key;
    }),
  );
  const direct = new Map<string, string[]>([[" ", ["Space"]]]);
  for (const key of rows.flat()) {
    if (key.label.length === 1 && key.code !== "Backspace")
      direct.set(key.label, [key.code]);
    if (key.shifted) direct.set(key.shifted, [shiftFor(key), key.code]);
  }
  return { rows, direct };
}

const TABLES = Object.fromEntries(
  LAYOUT_IDS.map((id) => [id, build(id)]),
) as Record<LayoutId, ReturnType<typeof build>>;

export const rowsFor = (layout: LayoutId): readonly (readonly Key[])[] =>
  TABLES[layout].rows;

/** The char a layout has on the key that types `ch` on US: ";" is "ñ" on Spanish keyboards. */
export function sameKey(ch: string, layout: LayoutId): string {
  const code = TABLES.us.direct.get(ch)?.at(-1);
  const key =
    code &&
    rowsFor(layout)
      .flat()
      .find((k) => k.code === code);
  return key && key.label.length === 1 ? key.label : ch;
}

/**
 * Keys to press for a char on a layout, as a sequence of chords (keys held together).
 * US-International: "a" → [[KeyA]], "A" → [[ShiftRight, KeyA]], "á" → [[Quote], [KeyA]], "ñ" → [[KeyN]].
 */
export function chordsFor(
  ch: string,
  layout: LayoutId = "us-intl",
): string[][] | undefined {
  const { direct } = TABLES[layout];
  const { altGr, dead, marks } = LAYOUTS[layout];
  const own = direct.get(ch);
  // A dead key alone waits for the next key: o'clock would become oçlock, so space comes first.
  if (own) return marks.includes(ch) ? [own, ["Space"]] : [own];
  const lower = ch.toLowerCase();
  const letter = altGr[lower];
  if (letter)
    return chordsFor(lower === ch ? letter : letter.toUpperCase(), layout);
  const accent = dead[lower];
  if (!accent) return undefined;
  const [mark, base] = accent;
  const first = direct.get(mark);
  const second = direct.get(lower === ch ? base : base.toUpperCase());
  return first && second ? [first, second] : undefined;
}

/**
 * Keys to light up next: Backspace while the typed text has a mistake, else the chord for the
 * next char (its second chord once the dead key of an accent was pressed).
 */
export function keysToPress(
  target: string,
  typed: string,
  deadPending: boolean,
  layout: LayoutId = "us-intl",
): string[] {
  if (typed !== target.slice(0, typed.length)) return ["Backspace"];
  const chords = chordsFor(target[typed.length] ?? "", layout) ?? [];
  return chords[deadPending && chords.length > 1 ? 1 : 0] ?? [];
}
