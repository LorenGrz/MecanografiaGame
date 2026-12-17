# MecanografiaGame

Minimal typing trainer in Spanish for **US-International** (default), **Latin American**, **Spain** and plain **US** keyboards. Play it at
https://lorengrz.github.io/MecanografiaGame/

- **Lecciones**: 76 exercises in 8 parts that introduce the keyboard row by row (home, top, bottom,
  numbers, review). Each try generates new random text from the lesson's keys.
- **Texto**: Monkeytype-style mode in Spanish or English, by time (15/30/60 s) or by word count
  (10/25/50). The text is either random words (about 1000 frequent ones per language, optional
  punctuation) or real sentences (written for the app plus public-domain classics from Project
  Gutenberg, always punctuated).
- **Mi texto**: paste your own text and type it once through. It is cleaned to what the keyboard can
  type (typographic quotes and dashes become plain ones, line breaks become spaces, emojis go away)
  and kept in the browser; `?modo=propio` opens it.
- **Opciones**: the bar shows the three modes (plus the lesson picker or "cambiar texto"); the button at the top right opens a small panel
  with what applies to the current mode: language, random words or sentences, time or words, amount,
  punctuation, accents (`áñ`: á → a, ñ → n, also for pasted text), keyboard and sound. Esc, a click
  outside or typing closes it.
- **Teclados**: US-International (default), Latin American, Spain and plain US. The on-screen keys,
  the lessons (";" becomes "ñ") and the hints follow the one picked. On US-International accents
  are a dead key (`'` then the vowel) and ñ is AltGr + n (only the N lights); on Latin American and
  Spain `´` lights and ñ has its own key; plain US drops accents and ñ. ¿ and ¡ stay only on Latin
  American and Spain. Chrome guesses Latin American or Spain the first time.
- A wrong key stays red until you delete it. The big on-screen keyboard lights the next key (or ⌫)
  and the hands show which finger to use. The results replace the text above the keyboard: ppm
  centered, with accuracy, errors and time in a row under it.
- On a phone (under 640 px) there is no keyboard drawing or hands: tapping the text opens the phone's
  own keyboard.
- Clicking with the mouse never takes the focus off the text; if it is lost anyway (another window),
  "escribí para seguir" shows over it.
- A clean link opens a start screen (lecciones / texto / mi texto, showing the lesson to continue); `?e=N` and
  `?modo=texto` go straight to the game, and the name at the top goes back to the start screen.
- Everything scales from one size unit (the smaller of what the width and height allow), so the
  keyboard and hands always fit, half-screen windows included.
- Like Monkeytype, each line ends with its space; at the end of a line `enter` also types that space.
- `enter` next, `tab` repeat/restart, `ctrl+backspace` deletes a word, `esc` moves to the top bar.

## Stack

Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS v4, Vitest + Testing
Library, pnpm, GitHub Actions → GitHub Pages.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:3000/MecanografiaGame
pnpm test       # Vitest 5 needs Node 22
pnpm lint && pnpm typecheck && pnpm build
```

## Architecture decisions

- Pure logic in `lib/` (engine, lessons, words, keymap, storage), tested without React; UI in
  `components/`, with one hook (`useTypingGame`) owning the state.
- Client-only game: progress lives in localStorage, no backend (ADR 0003, 0006).
- Own word lists instead of Monkeytype's (GPL); sentences are original or public domain.
- Keyboard layouts are data over one shared ANSI shape; lessons follow the physical key (ADR 0009).
- Light git flow: PRs to `main`, every merge deploys (ADR 0008).

## Lessons learned

- `cacheComponents` (create-next-app default in Next 16) is incompatible with `output: "export"`.
- A hidden `<input>` plus `input`/`compositionend` events handles dead keys and AltGr (á, ñ) without
  decoding key codes.
- A dead-key mark typed alone waits for the next key: on US-International `o'clock` becomes `oçlock`
  unless space comes after the `'`, so the hint lights space there.
- Preventing the default of `mousedown` keeps the focus where it is when a button is clicked.

## Next steps

- Test typing on real phones (dead keys and autocorrect on mobile keyboards).
- Per-key error stats to suggest which lesson to repeat.
