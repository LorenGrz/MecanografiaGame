import type { KeyboardEvent } from "react";
import type { Mode } from "@/lib/storage";
import { Wordmark } from "./Wordmark";

type Props = {
  /** Lesson index to continue from, or null on a first visit. */
  resume: number | null;
  onStart: (mode: Mode) => void;
};

const STEP: Record<string, number> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
};

/** Arrow keys move between the choices, like a menu (wrapping at the ends). */
function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  const step = STEP[e.key];
  if (step === undefined) return;
  e.preventDefault();
  const buttons = [
    ...(e.currentTarget.parentElement?.querySelectorAll("button") ?? []),
  ];
  const i = buttons.indexOf(e.currentTarget);
  buttons[(i + step + buttons.length) % buttons.length]?.focus();
}

/** Start screen: the name and three keycap-like choices. */
export function Home({ resume, onStart }: Props) {
  const choices: { mode: Mode; label: string; hint: string | null }[] = [
    {
      mode: "lessons",
      label: "lecciones",
      hint: resume === null ? null : `ejercicio ${resume + 1}`,
    },
    { mode: "text", label: "texto", hint: null },
    { mode: "custom", label: "mi texto", hint: null },
  ];
  return (
    <main className="fit h-dvh px-8">
      <div className="stage flex h-full flex-col items-center justify-center gap-[calc(var(--u)*1.2)]">
        <h1 className="enter text-[calc(var(--u)*1.1)] font-bold tracking-tight text-ink">
          <Wordmark />
        </h1>
        <div className="flex gap-[calc(var(--u)*0.4)]">
          {choices.map((c, i) => (
            <button
              key={c.mode}
              type="button"
              ref={(el) => {
                if (i === 0) el?.focus();
              }}
              onClick={() => onStart(c.mode)}
              onKeyDown={moveFocus}
              className="keycap enter flex w-[calc(var(--u)*4.2)] flex-col items-center justify-center gap-1 !h-[calc(var(--u)*2.2)]"
              style={{ animationDelay: `${120 + i * 90}ms` }}
            >
              <span className="text-[calc(var(--u)*0.42)] text-ink">
                {c.label}
              </span>
              {c.hint && (
                <span className="text-[max(12px,calc(var(--u)*0.24))] text-ink/60">
                  {c.hint}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
