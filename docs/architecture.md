# Architecture - MecanografiaGame

## Overview

A single static page. `app/page.tsx` renders `components/AppLoader.tsx`, which loads
`components/App.tsx` client-only. `App` shows `Home` (start screen) on a clean link and `Game` when the
URL has `?e=N` / `?modo=texto` (or `?modo=propio` with a saved pasted text) or a choice is made. All logic runs in the browser; there is no backend.

## Modules / boundaries

- `lib/engine.ts`: typing session as pure functions (`typeChar`, `backspace`, `finish`, `stats`).
- `lib/lessons.ts`: the 76 lesson key sets, `PART_STARTS`, `generateLesson`.
- `lib/words.ts`: `generateText` (random words from `lib/vocab/*`, ~1000 per language, optional
  punctuation), `generateSentences` (whole sentences from `lib/sentences/*`: written for the app plus
  public-domain fragments copied from Project Gutenberg), `stripAccents` (á → a, ñ → n, when the
  accents toggle is off), `normalizeText` (pasted text: typographic quotes/dashes to plain ones,
  whitespace to one space) and `fitText(text, layout)` (keyless accents stripped, other keyless chars
  dropped).
- `lib/layouts.ts`: the four keyboards (`us-intl` default, `latam`, `es`, `us`) as data over the same
  ANSI keys: the chars that differ from US, dead keys (´ ¨) and AltGr letters; `detectLayout` reads
  Chrome's `navigator.keyboard.getLayoutMap()` (ADR 0009).
- `lib/keymap.ts`: ANSI rows, finger per key, `rowsFor(layout)` (labels), `chordsFor(char, layout)`
  (shift on the opposite hand, dead key then letter, a dead-key mark typed alone is its key then space; ñ lights only N on US-Intl, typed with AltGr),
  `sameKey` (lessons keep their physical keys: ";" is "ñ" on Spanish keyboards).
- `lib/storage.ts`: settings and best ppm in localStorage (validated on read), URL `?e=N` / `?modo=texto` /
  `?modo=propio`. The custom mode is only valid with a non-empty `customText`.
- `lib/sound.ts`: synthesized key click (WebAudio).
- `components/App.tsx`: start screen vs game; `Home.tsx` is the start screen.
- Sizing: `.stage` in `app/globals.css` defines `--u` from its parent `.fit` size container (the area
  below the top bar, in `cqw`/`cqh`), so a wrapped bar never causes scroll; keyboard,
  hands, text, results and gaps are all multiples of it, so the game never scrolls. Under 40rem wide
  (phones) the keyboard and hands are not drawn and `--u` gets a bigger width share with its own
  height bound; the results screen never draws them either.
- `components/useTypingGame.ts`: all state; `Game.tsx` wires the hidden input and the layout; the rest are presentational
  (`CustomTextDialog` is the modal where the pasted text is cleaned before it is saved; it and
  `LessonGrid` share `Modal`).

`lib/` must not import React.

## Data model

localStorage key `mecanografia:v1`: `{ settings: Settings, best: { [lessonIndex]: wpm } }`. `Settings`
includes `accents` (Spanish keeps á/ü/ñ), `source` (random words or sentences), `layout` (keyboard;
guessed in Chrome until one is saved) and `customText` (the normalized pasted text, kept between
visits; each keyboard drops what it cannot type when it is played).

## Key flows

- **Typing**: keystrokes reach a hidden `<input>` (any key refocuses it, and mouse clicks outside a
  dialog never take its focus; when it is lost the text blurs under "escribí para seguir"). `input`/`compositionend`
  read the produced text (so dead keys arrive as `á`), `typeChar` appends it; Backspace is handled in
  `keydown`. The keyboard highlights `Backspace` while there is a mistake, else the chord for the next char.
- **Finish**: lessons end when typed === target and save best ppm; timed text ends from the interval
  in `useTypingGame`. Enter goes to the next lesson, Tab regenerates. While typing, Enter types the space
  that ends a line (`endsLine` in `TypingText` reads the layout; each space closes the word before it).

## External services

None (fonts are self-hosted by `next/font`).

## Env vars

None.

## Deploy

`.github/workflows/deploy.yml` builds the static export (`out/`) on every push to `main` and deploys
it to GitHub Pages (repo setting: Pages source = GitHub Actions). URL:
https://lorengrz.github.io/MecanografiaGame/
