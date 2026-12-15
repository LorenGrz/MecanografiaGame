export type Session = {
  readonly target: string;
  readonly typed: string;
  readonly errors: number;
  readonly keystrokes: number;
  readonly startedAt: number | null;
  readonly finishedAt: number | null;
};

export type Stats = {
  wpm: number;
  accuracy: number;
  errors: number;
  seconds: number;
};

export const createSession = (target: string): Session => ({
  target,
  typed: "",
  errors: 0,
  keystrokes: 0,
  startedAt: null,
  finishedAt: null,
});

export const isDone = (s: Session): boolean => s.typed === s.target;

/** A wrong char stays in `typed` (shown red) until it is deleted; the session ends only when typed === target. */
export function typeChar(s: Session, ch: string, now: number): Session {
  if (s.finishedAt !== null || s.typed.length >= s.target.length) return s;
  const typed = s.typed + ch;
  const next: Session = {
    ...s,
    typed,
    keystrokes: s.keystrokes + 1,
    errors: s.errors + (ch === s.target[s.typed.length] ? 0 : 1),
    startedAt: s.startedAt ?? now,
  };
  return typed === s.target ? { ...next, finishedAt: now } : next;
}

export function backspace(s: Session): Session {
  if (s.finishedAt !== null || s.typed === "") return s;
  return { ...s, typed: s.typed.slice(0, -1) };
}

/** Ends a timed session where it stands. */
export const finish = (s: Session, at: number): Session =>
  s.finishedAt === null ? { ...s, finishedAt: at } : s;

export const correctChars = (s: Session): number =>
  [...s.typed].filter((ch, i) => ch === s.target[i]).length;

export function stats(s: Session, now: number): Stats {
  const ms = s.startedAt === null ? 0 : (s.finishedAt ?? now) - s.startedAt;
  const minutes = ms / 60000;
  return {
    wpm: minutes > 0 ? Math.round(correctChars(s) / 5 / minutes) : 0,
    accuracy:
      s.keystrokes > 0
        ? Math.round(((s.keystrokes - s.errors) / s.keystrokes) * 100)
        : 100,
    errors: s.errors,
    seconds: Math.round(ms / 1000),
  };
}
