import { type ReactNode, useEffect, useRef, useState } from "react";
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

/** One line of the options panel: a quiet label on the left, its choices on the right. */
const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div
    role="group"
    aria-label={label}
    className="flex items-center justify-between gap-8"
  >
    <span className="text-sub/70">{label}</span>
    <div className="-mr-1.5 flex items-center">{children}</div>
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
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // While the panel is open, a click outside or Esc closes it (Esc gives the focus back to its button).
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Node && menu.current?.contains(e.target)))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      } else if (!menu.current?.contains(document.activeElement)) {
        // Typing in the text closes it, so no line stays hidden under it.
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Accents apply to Spanish text and pasted text; plain US has no way to type them.
  const showAccents =
    s.layout !== "us" &&
    (s.mode === "custom" || (s.mode === "text" && s.lang === "es"));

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
        className="flex flex-wrap items-center gap-x-6 gap-y-2 max-sm:-ml-1.5"
        aria-label="modos"
      >
        <div className="flex items-center">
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
        </div>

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
        ) : (
          s.mode === "custom" && (
            <button
              type="button"
              onClick={onOpenText}
              className="rounded-md bg-key px-2.5 py-1 text-ink hover:bg-key-edge"
            >
              cambiar texto
            </button>
          )
        )}

        <div ref={menu} className="relative">
          <button
            ref={toggle}
            type="button"
            aria-label="opciones"
            aria-expanded={open}
            aria-controls="options-panel"
            onClick={() => setOpen(!open)}
            className={`flex p-1 transition-colors ${open ? "text-accent" : "text-sub hover:text-ink"}`}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              className="size-4 fill-none stroke-current stroke-2"
              strokeLinecap="round"
            >
              <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
              <circle cx="15" cy="7" r="2" />
              <circle cx="9" cy="17" r="2" />
            </svg>
          </button>

          {open && (
            <div
              id="options-panel"
              className="absolute top-full right-0 z-10 mt-2 flex flex-col gap-1 rounded-lg bg-bg px-4 py-3 whitespace-nowrap ring-1 ring-key"
            >
              {s.mode === "text" && (
                <>
                  <Row label="idioma">
                    {LANGS.map((l) => (
                      <Option
                        key={l}
                        on={s.lang === l}
                        onClick={() => onChange({ lang: l })}
                      >
                        {l}
                      </Option>
                    ))}
                  </Row>
                  <Row label="texto">
                    {SOURCES.map(([src, name]) => (
                      <Option
                        key={src}
                        on={s.source === src}
                        onClick={() => onChange({ source: src })}
                      >
                        {name}
                      </Option>
                    ))}
                  </Row>
                  <Row label="por">
                    {KINDS.map(([k, name]) => (
                      <Option
                        key={k}
                        on={s.textKind === k}
                        onClick={() =>
                          onChange({
                            textKind: k,
                            amount: k === "time" ? 30 : 25,
                          })
                        }
                      >
                        {name}
                      </Option>
                    ))}
                  </Row>
                  <Row label="cantidad">
                    {AMOUNTS[s.textKind].map((n) => (
                      <Option
                        key={n}
                        on={s.amount === n}
                        onClick={() => onChange({ amount: n })}
                      >
                        {n}
                      </Option>
                    ))}
                  </Row>
                  {s.source === "words" && (
                    <Row label="signos">
                      <Option
                        on={s.punctuation}
                        onClick={() =>
                          onChange({ punctuation: !s.punctuation })
                        }
                        label="puntuación"
                      >
                        A.,
                      </Option>
                    </Row>
                  )}
                </>
              )}
              {showAccents && (
                <Row label="acentos">
                  <Option
                    on={s.accents}
                    onClick={() => onChange({ accents: !s.accents })}
                    label="acentos y ñ"
                  >
                    áñ
                  </Option>
                </Row>
              )}
              <Row label="teclado">
                {LAYOUT_IDS.map((id) => (
                  <Option
                    key={id}
                    on={s.layout === id}
                    onClick={() => onChange({ layout: id })}
                  >
                    {LAYOUTS[id].name}
                  </Option>
                ))}
              </Row>
              <Row label="sonido">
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
              </Row>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
