"use client";

import { useEffect, useRef, useState } from "react";
import { Hands } from "./Hands";
import { Keyboard } from "./Keyboard";
import { CustomTextDialog } from "./CustomTextDialog";
import { LessonGrid } from "./LessonGrid";
import { Results } from "./Results";
import { TopBar } from "./TopBar";
import { endsLine, TypingText } from "./TypingText";
import { useTypingGame } from "./useTypingGame";

type KeyLike = Pick<
  KeyboardEvent,
  "key" | "code" | "ctrlKey" | "altKey" | "preventDefault"
>;

type Props = {
  onHome: () => void;
  /** Opens the box to paste a text right away (the start screen's "mi texto" with none saved). */
  askText?: boolean;
};

export function Game({ onHome, askText = false }: Props) {
  const game = useTypingGame();
  const field = useRef<HTMLInputElement>(null);
  const text = useRef<HTMLLabelElement>(null);
  const [blurred, setBlurred] = useState(false);
  const [picking, setPicking] = useState(false);
  const [writing, setWriting] = useState(askText);

  // Latest key handler for the window listener below, which subscribes once.
  const handleKeyRef = useRef<(e: KeyLike) => void>(() => undefined);
  useEffect(() => {
    handleKeyRef.current = handleKey;
  });

  // Typing anywhere goes to the game (like Monkeytype). Tab, Enter and Space keep working on buttons,
  // and nothing is stolen while a dialog is open. AltGr (Ctrl+Alt on Windows) types ñ, so it passes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const altGr = e.ctrlKey && e.altKey && e.key.length === 1;
      if (
        document.querySelector("dialog[open]") ||
        e.metaKey ||
        ((e.ctrlKey || e.altKey) && !altGr)
      )
        return;
      const typing =
        e.key.length === 1 || e.key === "Backspace" || e.key === "Dead";
      const onButton = document.activeElement instanceof HTMLButtonElement;
      if (!typing || (onButton && e.key === " ")) return;
      if (document.activeElement === field.current) return;
      field.current?.focus();
      // This keydown already went to another element: chars still arrive through `input`,
      // but Backspace and dead keys must be handled here.
      if (e.key === "Backspace" || e.key === "Dead") handleKeyRef.current(e);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // A click anywhere but a dialog keeps the focus on the text, so it never blurs under the mouse.
  useEffect(() => {
    const keepFocus = (e: MouseEvent) => {
      if (!(e.target instanceof Element && e.target.closest("dialog")))
        e.preventDefault();
    };
    window.addEventListener("mousedown", keepFocus);
    return () => window.removeEventListener("mousedown", keepFocus);
  }, []);

  function closeDialogs() {
    setPicking(false);
    setWriting(false);
    field.current?.focus();
  }

  function flush(el: HTMLInputElement) {
    const text = el.value;
    el.value = "";
    if (text) game.input(text);
  }

  function handleKey(e: KeyLike) {
    if (e.key === "Escape") {
      // Keyboard way out of the text field, to the modes in the top bar.
      document.querySelector<HTMLButtonElement>("header nav button")?.focus();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      game.restart();
      return;
    }
    if (game.finished) {
      if (e.key === "Enter") {
        e.preventDefault();
        game.next();
      }
      return;
    }
    game.keyDown(e.code, e.key === "Dead");
    // Enter also types the space that ends a line, like Monkeytype.
    if (
      e.key === "Enter" &&
      text.current &&
      endsLine(text.current, game.session.typed.length)
    ) {
      e.preventDefault();
      game.input(" ");
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      game.erase(e.ctrlKey || e.altKey);
    }
  }

  return (
    <main className="enter mx-auto flex h-dvh w-full max-w-[1200px] flex-col items-center gap-4 px-5 py-5 sm:px-8 sm:py-6">
      <TopBar
        settings={game.settings}
        onChange={(patch) => {
          game.update(patch);
          field.current?.focus();
        }}
        onOpenLessons={() => setPicking(true)}
        onOpenText={() => setWriting(true)}
        onHome={onHome}
      />

      <input
        ref={field}
        id="typing"
        aria-label="escribí el texto"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        className="pointer-events-none absolute size-0 border-0 p-0 opacity-0"
        onKeyDown={(e) => handleKey(e)}
        onKeyUp={game.keyUp}
        onInput={(e) => {
          if (!(e.nativeEvent as InputEvent).isComposing)
            flush(e.currentTarget);
        }}
        onCompositionEnd={(e) => flush(e.currentTarget)}
        onFocus={() => setBlurred(false)}
        onBlur={() => {
          setBlurred(true);
          game.keyUp();
        }}
      />

      <div className="fit min-h-0 w-full flex-1">
        <div className="stage flex h-full flex-col items-center gap-[calc(var(--u)*0.4)]">
          <section className="flex w-full max-w-[calc(var(--u)*16.7)] flex-1 flex-col justify-center gap-[calc(var(--u)*0.2)]">
            {game.result ? (
              <Results
                stats={game.result}
                best={game.bestBefore}
                onNext={() => {
                  game.next();
                  field.current?.focus();
                }}
                onRepeat={() => {
                  game.restart();
                  field.current?.focus();
                }}
              />
            ) : (
              <>
                <div className="flex h-[calc(var(--u)*0.5)] items-end text-[calc(var(--u)*0.4)] leading-none text-accent">
                  {game.secondsLeft !== null &&
                    game.session.startedAt !== null &&
                    game.secondsLeft}
                </div>
                <div className="relative">
                  <label
                    ref={text}
                    htmlFor="typing"
                    className={`relative block cursor-text transition-[filter,opacity] duration-200 ${
                      blurred ? "opacity-40 blur-[3px]" : ""
                    }`}
                  >
                    <TypingText
                      target={game.session.target}
                      typed={game.session.typed}
                      typing={game.session.startedAt !== null}
                    />
                  </label>
                  {blurred && (
                    <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-[calc(var(--u)*0.32)] text-ink">
                      escribí para seguir
                    </p>
                  )}
                </div>
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-key">
                  <div
                    className="h-full bg-accent transition-[width] duration-150 ease-out"
                    style={{ width: `${game.progress * 100}%` }}
                  />
                </div>
              </>
            )}
          </section>

          {/* The results take the whole stage, and phones type on their own keyboard. */}
          {!game.result && (
            <div className="hidden flex-col items-center gap-[calc(var(--u)*0.35)] sm:flex">
              <Keyboard
                next={game.nextKeys}
                down={game.down}
                wrong={game.wrong}
                layout={game.settings.layout}
              />
              <Hands active={game.fingers} />
            </div>
          )}
        </div>
      </div>

      {writing && (
        <CustomTextDialog
          text={game.settings.customText}
          layout={game.settings.layout}
          onSave={(customText) => {
            game.update({ mode: "custom", customText });
            closeDialogs();
          }}
          onClose={closeDialogs}
        />
      )}

      {picking && (
        <LessonGrid
          current={game.settings.lesson}
          best={game.best}
          layout={game.settings.layout}
          onPick={(lesson) => {
            game.update({ mode: "lessons", lesson });
            closeDialogs();
          }}
          onClose={closeDialogs}
        />
      )}
    </main>
  );
}
