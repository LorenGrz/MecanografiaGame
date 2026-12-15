# Architecture - MecanografiaGame

## Overview

A single static page. `app/page.tsx` renders `components/AppLoader.tsx`, which loads
`components/App.tsx` client-only. `App` shows `Home` (start screen) on a clean link and `Game` when the
URL has `?e=N` / `?modo=texto` (or `?modo=propio` with a saved pasted text) or a choice is made. All logic runs in the browser; there is no backend.

## Modules / boundaries

- `lib/engine.ts`: typing session as pure functions (`typeChar`, `backspace`, `finish`, `stats`).
- `lib/lessons.ts`: the 76 lesson key sets, `PART_STARTS`, `generateLesson`.
- `lib/words.ts`: es/en word lists, `generateText` (optional punctuation), `stripAccents` (á → a, ñ → n,
  when the accents toggle is off), `cleanText` (pasted text made typeable: typographic quotes/dashes to
  plain ones, whitespace to one space, keyless accents stripped, other keyless chars dropped).
- `lib/keymap.ts`: US ANSI rows, finger per key, `chordsFor(char)` (shift on the opposite hand, US-Intl dead keys; ñ lights only N, typed with AltGr).
- `lib/storage.ts`: settings and best ppm in localStorage (validated on read), URL `?e=N` / `?modo=texto` /
  `?modo=propio`. The custom mode is only valid with a non-empty `customText`.
- `lib/sound.ts`: synthesized key click (WebAudio).
- `components/App.tsx`: start screen vs game; `Home.tsx` is the start screen.
- Sizing: `.stage` in `app/globals.css` defines `--u` from its parent `.fit` size container (the area
  below the top bar, in `cqw`/`cqh`), so a wrapped bar never causes scroll; keyboard,
  hands, text, results and gaps are all multiples of it, so the game never scrolls.
- `components/useTypingGame.ts`: all state; `Game.tsx` wires the hidden input and the layout; the rest are presentational
  (`CustomTextDialog` is the modal where the pasted text is cleaned before it is saved; it and
  `LessonGrid` share `Modal`).

`lib/` must not import React.

## Data model

localStorage key `mecanografia:v1`: `{ settings: Settings, best: { [lessonIndex]: wpm } }`. `Settings`
includes `accents` (Spanish keeps á/ü/ñ) and `customText` (the cleaned pasted text, kept between visits).

## Key flows

- **Typing**: keystrokes reach a hidden `<input>` (any key refocuses it). `input`/`compositionend`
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
