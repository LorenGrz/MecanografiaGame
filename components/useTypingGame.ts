import { useEffect, useEffectEvent, useState } from "react";
import {
  backspace,
  createSession,
  finish,
  type Session,
  stats,
  typeChar,
} from "@/lib/engine";
import { fingerOf, type Finger, keysToPress } from "@/lib/keymap";
import { detectLayout, type LayoutId } from "@/lib/layouts";
import { generateLesson, lessonKeys, LESSONS } from "@/lib/lessons";
import { applyUrl, load, save, type Settings, urlFor } from "@/lib/storage";
import { playClick } from "@/lib/sound";
import {
  fitText,
  generateSentences,
  generateText,
  stripAccents,
} from "@/lib/words";

// Enough words that nobody runs out before the clock does.
const TIMED_WORDS = 200;

function makeTarget(s: Settings): string {
  if (s.mode === "lessons")
    return generateLesson(lessonKeys(LESSONS[s.lesson] ?? "fj", s.layout));
  const text =
    s.mode === "custom"
      ? s.customText
      : s.source === "sentences"
        ? generateSentences(
            s.lang,
            s.textKind === "time" ? TIMED_WORDS : s.amount,
          )
        : generateText(
            s.lang,
            s.textKind === "time" ? TIMED_WORDS : s.amount,
            s.punctuation,
          );
  return fitText(s.accents ? text : stripAccents(text), s.layout);
}

type KeyboardApi = {
  getLayoutMap(): Promise<ReadonlyMap<string, string>>;
};

/** Chrome's guess of the plugged-in keyboard; other browsers have no such API. */
async function guessLayout(): Promise<LayoutId | undefined> {
  const keyboard = (navigator as Navigator & { keyboard?: KeyboardApi })
    .keyboard;
  return keyboard ? detectLayout(await keyboard.getLayoutMap()) : undefined;
}

const timeLimit = (s: Settings): number | null =>
  s.mode === "text" && s.textKind === "time" ? s.amount * 1000 : null;

function initial() {
  const saved = load();
  const settings = applyUrl(saved.settings, window.location.search);
  return { ...saved, settings };
}

/** All game state: settings, progress, the current session and what the keyboard should show. */
export function useTypingGame() {
  const [{ settings, best, layoutSaved }, setSaved] = useState(initial);
  const [session, setSession] = useState(() =>
    createSession(makeTarget(settings)),
  );
  const [bestBefore, setBestBefore] = useState<number | undefined>(undefined);
  const [now, setNow] = useState(0);
  const [down, setDown] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  const [deadPending, setDeadPending] = useState(false);

  const limit = timeLimit(settings);
  const running = session.startedAt !== null && session.finishedAt === null;
  const finished = session.finishedAt !== null;

  // Ticks the clock while a session runs; a timed session ends here when time is up.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (limit !== null)
        setSession((s) =>
          s.startedAt !== null && t - s.startedAt >= limit
            ? finish(s, s.startedAt + limit)
            : s,
        );
    }, 100);
    return () => window.clearInterval(id);
  }, [running, limit]);

  const onGuess = useEffectEvent((layout: LayoutId | undefined) => {
    if (layout && layout !== settings.layout) update({ layout });
  });

  // Until a keyboard is saved, ask the browser once which one is plugged in.
  useEffect(() => {
    if (layoutSaved) return;
    let live = true;
    guessLayout()
      .then((layout) => live && onGuess(layout))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [layoutSaved]);

  function restart(next: Settings = settings) {
    setSession(createSession(makeTarget(next)));
    setDeadPending(false);
    setBestBefore(undefined);
  }

  function update(patch: Partial<Settings>) {
    const next = { ...settings, ...patch };
    setSaved({ settings: next, best, layoutSaved: true });
    save(next, best);
    window.history.replaceState(null, "", urlFor(next));
    // Sound changes nothing on screen, so the text and what was typed stay.
    if (Object.keys(patch).some((key) => key !== "sound")) restart(next);
  }

  function onFinish(done: Session) {
    if (settings.mode !== "lessons" || done.finishedAt === null) return;
    const { wpm } = stats(done, done.finishedAt);
    const prev = best[settings.lesson];
    setBestBefore(prev);
    if (prev === undefined || wpm > prev) {
      const nextBest = { ...best, [settings.lesson]: wpm };
      setSaved({ settings, best: nextBest, layoutSaved });
      save(settings, nextBest);
    }
  }

  function input(text: string) {
    setDeadPending(false);
    let s = session;
    let lastWrong = false;
    for (const ch of text) {
      const before = s;
      s = typeChar(s, ch, Date.now());
      if (s === before) continue;
      lastWrong = ch !== s.target[s.typed.length - 1];
      if (settings.sound) playClick(lastWrong);
    }
    setWrong(lastWrong);
    setSession(s);
    if (s.finishedAt !== null && session.finishedAt === null) onFinish(s);
  }

  function erase(word: boolean) {
    let s = backspace(session);
    if (word) while (s.typed !== "" && !s.typed.endsWith(" ")) s = backspace(s);
    setSession(s);
  }

  function next() {
    if (settings.mode === "lessons" && settings.lesson < LESSONS.length - 1)
      update({ lesson: settings.lesson + 1 });
    else restart();
  }

  const pos = session.typed.length;
  const nextKeys = finished
    ? []
    : keysToPress(session.target, session.typed, deadPending, settings.layout);
  const fingers = nextKeys
    .map(fingerOf)
    .filter((f): f is Finger => f !== undefined);

  const elapsed =
    session.startedAt === null ? 0 : Math.max(0, now - session.startedAt);
  const progress =
    limit !== null ? Math.min(1, elapsed / limit) : pos / session.target.length;
  const secondsLeft =
    limit !== null ? Math.ceil((limit - elapsed) / 1000) : null;

  return {
    settings,
    best,
    bestBefore,
    session,
    finished,
    result: finished ? stats(session, session.finishedAt) : null,
    nextKeys,
    fingers,
    down,
    wrong,
    progress,
    secondsLeft,
    update,
    restart,
    next,
    input,
    erase,
    keyDown: (code: string, dead: boolean) => {
      setDown(code);
      if (dead) setDeadPending(true);
    },
    keyUp: () => setDown(null),
  };
}
