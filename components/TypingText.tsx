import { useLayoutEffect, useRef } from "react";

type Props = {
  target: string;
  typed: string;
  typing: boolean;
};

const LINES = 3;

/** Monkeytype-style text: typed chars light up, wrong ones turn red, a smooth caret, three lines that scroll. */
export function TypingText({ target, typed, typing }: Props) {
  const inner = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLDivElement>(null);

  // Positions the caret and scrolls the lines; reads layout, so it has to run after the DOM updates.
  useLayoutEffect(() => {
    const box = inner.current;
    const bar = caret.current;
    if (!box || !bar) return;
    const at = typed.length;
    const span = box.querySelector<HTMLElement>(
      `[data-i="${Math.min(at, target.length - 1)}"]`,
    );
    if (!span) return;
    const x = span.offsetLeft + (at >= target.length ? span.offsetWidth : 0);
    const y = span.offsetTop;
    const line = span.offsetHeight;
    bar.style.transform = `translate(${x}px, ${y}px)`;
    bar.style.height = `${line}px`;
    box.style.transform = `translateY(${-Math.max(0, y - line)}px)`;
  }, [typed, target]);

  // Each space opens the word after it, so a line that wraps starts with its space, in view.
  const words: { start: number; text: string }[] = [];
  let start = 0;
  for (let i = 1; i <= target.length; i++) {
    if (i === target.length || target[i] === " ") {
      words.push({ start, text: target.slice(start, i) });
      start = i;
    }
  }

  return (
    <div
      className="relative w-full overflow-hidden text-[calc(var(--u)*0.47)] leading-[1.6]"
      style={{ height: `${LINES * 1.6}em` }}
    >
      <div
        ref={inner}
        className="scroller relative flex flex-wrap transition-transform duration-150"
      >
        <div
          ref={caret}
          className="caret absolute top-0 left-0 w-[3px] rounded-full bg-accent"
          data-typing={typing || undefined}
        />
        {words.map((w) => (
          <span key={w.start} className="whitespace-pre">
            {[...w.text].map((ch, j) => {
              const i = w.start + j;
              const t = typed[i];
              const state = t === undefined ? "todo" : t === ch ? "ok" : "bad";
              return (
                <span
                  key={i}
                  data-i={i}
                  className={
                    state === "ok"
                      ? "text-ink"
                      : state === "bad"
                        ? ch === " "
                          ? "rounded-sm bg-error/35"
                          : "text-error"
                        : "text-sub"
                  }
                >
                  {ch}
                </span>
              );
            })}
          </span>
        ))}
      </div>
    </div>
  );
}
