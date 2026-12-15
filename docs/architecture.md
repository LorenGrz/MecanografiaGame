# Architecture - MecanografiaGame

## Overview

A single static page. `app/page.tsx` renders `components/GameLoader.tsx`, which loads the game
client-only. All logic runs in the browser; there is no backend.

## Modules / boundaries

- `lib/engine.ts`: typing session as pure functions (`typeChar`, `backspace`, `finish`, `stats`).
- `lib/lessons.ts`: the 76 lesson key sets, `PART_STARTS`, `generateLesson`.
- `lib/words.ts`: es/en word lists, `generateText` (optional punctuation).
- `lib/keymap.ts`: US ANSI rows, finger per key, `chordsFor(char)` (shift on the opposite hand, US-Intl dead keys).
- `lib/storage.ts`: settings and best ppm in localStorage (validated on read), URL `?e=N` / `?modo=texto`.
- `lib/sound.ts`: synthesized key click (WebAudio).
- `components/useTypingGame.ts`: all state; `Game.tsx` wires the hidden input and the layout; the rest are presentational.

`lib/` must not import React.

## Data model

localStorage key `mecanografia:v1`: `{ settings: Settings, best: { [lessonIndex]: wpm } }`.

## Key flows

- **Typing**: keystrokes reach a hidden `<input>` (any key refocuses it). `input`/`compositionend`
  read the produced text (so dead keys arrive as `á`), `typeChar` appends it; Backspace is handled in
  `keydown`. The keyboard highlights `Backspace` while there is a mistake, else the chord for the next char.
- **Finish**: lessons end when typed === target and save best ppm; timed text ends from the interval
  in `useTypingGame`. Enter goes to the next lesson, Tab regenerates.

## External services

None (fonts are self-hosted by `next/font`).

## Env vars

None.

## Deploy

`.github/workflows/deploy.yml` builds the static export (`out/`) on every push to `main` and deploys
it to GitHub Pages (repo setting: Pages source = GitHub Actions). URL:
https://lorengrz.github.io/MecanografiaGame/
