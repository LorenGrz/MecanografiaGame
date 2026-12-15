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

const DIRECT = new Map<string, string[]>([[" ", ["Space"]]]);
for (const key of KEYS.values()) {
  if (key.label.length === 1 && key.code !== "Backspace")
    DIRECT.set(key.label, [key.code]);
  if (key.shifted) DIRECT.set(key.shifted, [shiftFor(key), key.code]);
}

/** ñ is typed with AltGr + n, so only its letter key lights up. */
const ALTGR: Record<string, string> = { ñ: "n" };

/** US-International dead keys: ' + vowel = acute, " + u = ü. */
const DEAD: Record<string, [string, string]> = {
  á: ["'", "a"],
  é: ["'", "e"],
  í: ["'", "i"],
  ó: ["'", "o"],
  ú: ["'", "u"],
  ü: ['"', "u"],
};

/**
 * Keys to press for a char, as a sequence of chords (keys held together).
 * "a" → [[KeyA]], "A" → [[ShiftRight, KeyA]], "á" → [[Quote], [KeyA]], "ñ" → [[KeyN]].
 */
export function chordsFor(ch: string): string[][] | undefined {
  const direct = DIRECT.get(ch);
  if (direct) return [direct];
  const lower = ch.toLowerCase();
  const altGr = ALTGR[lower];
  if (altGr) return chordsFor(lower === ch ? altGr : altGr.toUpperCase());
  const dead = DEAD[lower];
  if (!dead) return undefined;
  const [accent, base] = dead;
  const first = DIRECT.get(accent);
  const second = DIRECT.get(lower === ch ? base : base.toUpperCase());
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
): string[] {
  if (typed !== target.slice(0, typed.length)) return ["Backspace"];
  const chords = chordsFor(target[typed.length] ?? "") ?? [];
  return chords[deadPending && chords.length > 1 ? 1 : 0] ?? [];
}
