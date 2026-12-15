"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Hands } from "./Hands";
import { Keyboard } from "./Keyboard";
import { LessonGrid } from "./LessonGrid";
import { Results } from "./Results";
import { TopBar } from "./TopBar";
import { TypingText } from "./TypingText";
import { useTypingGame } from "./useTypingGame";

export function Game() {
  const g = useTypingGame();
  const field = useRef<HTMLInputElement>(null);
  const [blurred, setBlurred] = useState(false);
  const [picking, setPicking] = useState(false);

  // Any key typed anywhere goes to the game (like Monkeytype), unless the lesson grid is open.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (
        document.querySelector("dialog[open]") ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (document.activeElement !== field.current) field.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function flush(el: HTMLInputElement) {
    const text = el.value;
    el.value = "";
    if (text) g.input(text);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Tab") {
      e.preventDefault();
      g.restart();
      return;
    }
    if (g.finished) {
      if (e.key === "Enter") {
        e.preventDefault();
        g.next();
      }
      return;
    }
    g.keyDown(e.code, e.key === "Dead");
    if (e.key === "Backspace") {
      e.preventDefault();
      g.erase(e.ctrlKey || e.altKey);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1100px] flex-col items-center gap-6 px-8 py-6">
      <TopBar
        settings={g.settings}
        onChange={(patch) => {
          g.update(patch);
          field.current?.focus();
        }}
        onOpenLessons={() => setPicking(true)}
      />

      <input
        ref={field}
        id="typing"
        aria-label="escribí el texto"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="pointer-events-none absolute size-0 opacity-0"
        onKeyDown={onKeyDown}
        onKeyUp={g.keyUp}
        onInput={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing)
            flush(e.currentTarget);
        }}
        onCompositionEnd={(e) => flush(e.currentTarget)}
        onFocus={() => setBlurred(false)}
        onBlur={() => {
          setBlurred(true);
          g.keyUp();
        }}
      />

      <section className="flex w-full max-w-[900px] flex-1 flex-col justify-center gap-3">
        {g.result ? (
          <Results
            stats={g.result}
            best={g.bestBefore}
            onNext={() => {
              g.next();
              field.current?.focus();
            }}
            onRepeat={() => {
              g.restart();
              field.current?.focus();
            }}
          />
        ) : (
          <>
            <div className="flex h-8 items-end text-2xl text-accent">
              {g.secondsLeft !== null &&
                g.session.startedAt !== null &&
                g.secondsLeft}
            </div>
            <label
              htmlFor="typing"
              className={`relative block cursor-text transition-[filter,opacity] duration-200 ${
                blurred ? "opacity-40 blur-[3px]" : ""
              }`}
            >
              <TypingText
                target={g.session.target}
                typed={g.session.typed}
                typing={g.session.startedAt !== null}
              />
            </label>
            <div className="h-[2px] w-full overflow-hidden rounded-full bg-key">
              <div
                className="h-full bg-accent transition-[width] duration-150 ease-out"
                style={{ width: `${g.progress * 100}%` }}
              />
            </div>
          </>
        )}
      </section>

      <div className="flex flex-col items-center gap-6 pb-4">
        <Keyboard next={g.nextKeys} down={g.down} wrong={g.wrong} />
        <Hands active={g.fingers} />
      </div>

      {picking && (
        <LessonGrid
          current={g.settings.lesson}
          best={g.best}
          onPick={(lesson) => {
            g.update({ mode: "lessons", lesson });
            setPicking(false);
            field.current?.focus();
          }}
          onClose={() => {
            setPicking(false);
            field.current?.focus();
          }}
        />
      )}
    </main>
  );
}
