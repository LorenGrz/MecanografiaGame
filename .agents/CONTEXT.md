# MecanografiaGame - Repository Context

<!-- Keep this file <= 60 lines: AGENTS.md tells every session to read it first, so keep it short. -->

## Purpose

Minimal typing trainer for US-International (default), Latin American, Spain and plain US keyboards: 76 lessons + Monkeytype-style text mode (es/en, random words or real sentences, accents and ñ optional) + "mi texto" (play your own pasted text). Live: https://lorengrz.github.io/MecanografiaGame/

## Stack

Next.js 16 static export (basePath `/MecanografiaGame`), React 19, Tailwind v4, Vitest 5 (Node 22), pnpm.

## Commands

See AGENTS.md for the full table (dev/test/lint/typecheck/format/format:check).

## Architecture

- `lib/engine.ts`: pure typing session (wrong chars stay red until deleted; done when typed === target).
- `lib/lessons.ts` (76 key sets, 8 parts), `lib/words.ts` (words from `lib/vocab`, sentences from `lib/sentences`, punctuation, `stripAccents`, `normalizeText`/`fitText` for pasted text), `lib/layouts.ts` (the four keyboards as data, Chrome detection), `lib/keymap.ts` (ANSI keys, fingers, per-layout labels and chords), `lib/storage.ts` (settings incl. `accents`, `source`, `layout` and `customText` + best ppm in localStorage, URL `?e=N` / `?modo=texto` / `?modo=propio`), `lib/sound.ts` (WebAudio click).
- `components/App.tsx` picks start screen (`Home`) or `Game`; sizes derive from `--u` (`.stage` inside a `.fit` size container, globals.css).
- `components/useTypingGame.ts` owns state; `Game.tsx` wires a hidden input; `TypingText`, `Keyboard`, `Hands`, `Results`, `TopBar`, `LessonGrid`, `CustomTextDialog` are presentational.

## Conventions

See the stack conventions section in AGENTS.md for stack-specific rules.

## Known issues

- Phones: no keyboard drawing, typing on the phone keyboard (untested on real devices). The keyboard chosen in the app must match the OS one; plain US has no accents or ñ.

## Repo facts

- Owner: LorenGrz
- Base branch: main (light flow, ADR 0008) — rules: "Workflow contract" in AGENTS.md
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` on push to main

Last validated: 2026-12-16
