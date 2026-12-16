import { isLayout, type LayoutId } from "./layouts";
import { normalizeText, type Lang } from "./words";
import { LESSONS } from "./lessons";

export type Mode = "lessons" | "text" | "custom";
export type TextKind = "time" | "words";
/** Random frequent words, or whole real sentences. */
export type Source = "words" | "sentences";

export type Settings = {
  mode: Mode;
  lesson: number;
  lang: Lang;
  source: Source;
  textKind: TextKind;
  amount: number;
  punctuation: boolean;
  /** Spanish text keeps á, ü and ñ; off turns them into a, u and n. */
  accents: boolean;
  /** The player's own pasted text, tidied up; each keyboard drops what it cannot type when playing it. */
  customText: string;
  layout: LayoutId;
  sound: boolean;
};

/** Best wpm per lesson index; a lesson with an entry counts as completed. */
export type Best = Record<number, number>;

export const AMOUNTS: Record<TextKind, readonly number[]> = {
  time: [15, 30, 60],
  words: [10, 25, 50],
};

export const DEFAULT_SETTINGS: Settings = {
  mode: "lessons",
  lesson: 0,
  lang: "es",
  source: "words",
  textKind: "words",
  amount: 25,
  punctuation: false,
  accents: true,
  customText: "",
  layout: "us-intl",
  sound: true,
};

const KEY = "mecanografia:v1";

/** The custom mode can only be played with a pasted text saved. */
export const hasCustomText = (s: Pick<Settings, "customText">): boolean =>
  s.customText !== "";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;

const isLesson = (v: unknown): v is number =>
  Number.isInteger(v) && (v as number) >= 0 && (v as number) < LESSONS.length;

/** Narrows whatever is in storage (or the URL) to valid settings; anything unknown falls back to the default. */
export function parseSettings(raw: unknown): Settings {
  const r = isRecord(raw) ? raw : {};
  const d = DEFAULT_SETTINGS;
  const textKind =
    r.textKind === "time" || r.textKind === "words" ? r.textKind : d.textKind;
  const amount =
    typeof r.amount === "number" && AMOUNTS[textKind].includes(r.amount)
      ? r.amount
      : textKind === "time"
        ? 30
        : 25;
  const customText =
    typeof r.customText === "string" ? normalizeText(r.customText) : "";
  return {
    mode:
      r.mode === "text" ||
      r.mode === "lessons" ||
      (r.mode === "custom" && hasCustomText({ customText }))
        ? r.mode
        : d.mode,
    lesson: isLesson(r.lesson) ? r.lesson : d.lesson,
    lang: r.lang === "en" || r.lang === "es" ? r.lang : d.lang,
    source:
      r.source === "words" || r.source === "sentences" ? r.source : d.source,
    textKind,
    amount,
    punctuation:
      typeof r.punctuation === "boolean" ? r.punctuation : d.punctuation,
    accents: typeof r.accents === "boolean" ? r.accents : d.accents,
    customText,
    layout: isLayout(r.layout) ? r.layout : d.layout,
    sound: typeof r.sound === "boolean" ? r.sound : d.sound,
  };
}

function parseBest(raw: unknown): Best {
  if (!isRecord(raw)) return {};
  const best: Best = {};
  for (const [k, v] of Object.entries(raw)) {
    const i = Number(k);
    if (isLesson(i) && typeof v === "number" && v >= 0) best[i] = v;
  }
  return best;
}

/** Saved settings and progress; `layoutSaved` is false until a keyboard was ever stored, so it can be guessed once. */
export function load(): {
  settings: Settings;
  best: Best;
  layoutSaved: boolean;
} {
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    // corrupted storage: start fresh
  }
  const r = isRecord(raw) ? raw : {};
  return {
    settings: parseSettings(r.settings),
    best: parseBest(r.best),
    layoutSaved: isRecord(r.settings) && isLayout(r.settings.layout),
  };
}

export function save(settings: Settings, best: Best): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ settings, best }));
  } catch {
    // storage full or blocked: progress just isn't kept
  }
}

/** `?e=23` opens lesson 23; `?modo=texto` the text mode; `?modo=propio` the pasted text, if there is one. */
export function applyUrl(settings: Settings, search: string): Settings {
  const params = new URLSearchParams(search);
  const modo = params.get("modo");
  if (modo === "texto") return { ...settings, mode: "text" };
  if (modo === "propio")
    return hasCustomText(settings) ? { ...settings, mode: "custom" } : settings;
  const e = Number(params.get("e"));
  return isLesson(e - 1)
    ? { ...settings, mode: "lessons", lesson: e - 1 }
    : settings;
}

/** True when the URL asks for a lesson, the text mode or a saved pasted text (other params, like tracking ones, don't). */
export const opensGame = (
  search: string,
  settings: Settings = DEFAULT_SETTINGS,
): boolean => applyUrl(settings, search) !== settings;

export const urlFor = (s: Settings): string =>
  s.mode === "text"
    ? "?modo=texto"
    : s.mode === "custom"
      ? "?modo=propio"
      : `?e=${s.lesson + 1}`;
