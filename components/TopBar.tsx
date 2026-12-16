import type { ReactNode } from "react";
import { Wordmark } from "./Wordmark";
import type { Lang } from "@/lib/words";
import { LAYOUT_IDS, LAYOUTS } from "@/lib/layouts";
import {
  AMOUNTS,
  hasCustomText,
  type Mode,
  type Settings,
  type Source,
  type TextKind,
} from "@/lib/storage";

type Props = {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onOpenLessons: () => void;
  onOpenText: () => void;
  onHome: () => void;
};

function Option({
  on,
  onClick,
  children,
  label,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onClick}
      className={`px-1.5 py-1 transition-colors ${on ? "text-accent" : "text-sub hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

const Group = ({
  children,
  label,
}: {
  children: ReactNode;
  label?: string;
}) => (
  <div
    role={label ? "group" : undefined}
    aria-label={label}
    className="flex items-center"
  >
    {children}
  </div>
);

const MODES: [Mode, string][] = [
  ["lessons", "lecciones"],
  ["text", "texto"],
  ["custom", "mi texto"],
];
const LANGS: Lang[] = ["es", "en"];
const SOURCES: [Source, string][] = [
  ["words", "al azar"],
  ["sentences", "frases"],
];
const KINDS: [TextKind, string][] = [
  ["time", "tiempo"],
  ["words", "palabras"],
];

export function TopBar({
  settings,
  onChange,
  onOpenLessons,
  onOpenText,
  onHome,
}: Props) {
  const s = settings;
  // Plain US has no way to type them, so the text goes without.
  const accents = s.layout !== "us" && (
    <Option
      on={s.accents}
      onClick={() => onChange({ accents: !s.accents })}
      label="acentos y ñ"
    >
      áñ
    </Option>
  );
  return (
    <header className="flex w-full flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[13px]">
      <h1>
        <button
          type="button"
          onClick={onHome}
          aria-label="mecanografía, volver al inicio"
          className="text-lg font-bold tracking-tight text-ink"
        >
          <Wordmark />
        </button>
      </h1>

      <nav
        className="flex flex-wrap items-center gap-x-6 gap-y-2"
        aria-label="opciones"
      >
        <Group>
          {MODES.map(([m, name]) => (
            <Option
              key={m}
              on={s.mode === m}
              onClick={() =>
                m === "custom" && !hasCustomText(s)
                  ? onOpenText()
                  : onChange({ mode: m })
              }
            >
              {name}
            </Option>
          ))}
        </Group>

        {s.mode === "lessons" ? (
          <button
            type="button"
            onClick={onOpenLessons}
            className="flex items-center gap-2 rounded-md bg-key px-2.5 py-1 text-ink hover:bg-key-edge"
            aria-label={`ejercicio ${s.lesson + 1}, elegir otro`}
          >
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-3.5 fill-current text-sub"
            >
              {[0, 6, 12].flatMap((y) =>
                [0, 6, 12].map((x) => (
                  <rect
                    key={`${x}${y}`}
                    x={x}
                    y={y}
                    width="4"
                    height="4"
                    rx="1"
                  />
                )),
              )}
            </svg>
            {s.lesson + 1}
          </button>
        ) : s.mode === "custom" ? (
          <>
            <button
              type="button"
              onClick={onOpenText}
              className="rounded-md bg-key px-2.5 py-1 text-ink hover:bg-key-edge"
            >
              cambiar texto
            </button>
            {accents}
          </>
        ) : (
          <>
            <Group>
              {LANGS.map((l) => (
                <Option
                  key={l}
                  on={s.lang === l}
                  onClick={() => onChange({ lang: l })}
                >
                  {l}
                </Option>
              ))}
            </Group>
            <Group label="texto">
              {SOURCES.map(([src, name]) => (
                <Option
                  key={src}
                  on={s.source === src}
                  onClick={() => onChange({ source: src })}
                >
                  {name}
                </Option>
              ))}
            </Group>
            <Group>
              {KINDS.map(([k, name]) => (
                <Option
                  key={k}
                  on={s.textKind === k}
                  onClick={() =>
                    onChange({ textKind: k, amount: k === "time" ? 30 : 25 })
                  }
                >
                  {name}
                </Option>
              ))}
            </Group>
            <Group>
              {AMOUNTS[s.textKind].map((n) => (
                <Option
                  key={n}
                  on={s.amount === n}
                  onClick={() => onChange({ amount: n })}
                >
                  {n}
                </Option>
              ))}
            </Group>
            {s.source === "words" && (
              <Option
                on={s.punctuation}
                onClick={() => onChange({ punctuation: !s.punctuation })}
                label="puntuación"
              >
                A.,
              </Option>
            )}
            {s.lang === "es" && accents}
          </>
        )}

        <Group label="teclado">
          {LAYOUT_IDS.map((id) => (
            <Option
              key={id}
              on={s.layout === id}
              onClick={() => onChange({ layout: id })}
            >
              {LAYOUTS[id].name}
            </Option>
          ))}
        </Group>

        <Option
          on={s.sound}
          onClick={() => onChange({ sound: !s.sound })}
          label={s.sound ? "silenciar" : "activar sonido"}
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current stroke-2"
          >
            <path d="M4 9h4l5-4v14l-5-4H4z" strokeLinejoin="round" />
            {s.sound ? (
              <path
                d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"
                strokeLinecap="round"
              />
            ) : (
              <path d="M17 9l5 6M22 9l-5 6" strokeLinecap="round" />
            )}
          </svg>
        </Option>
      </nav>
    </header>
  );
}
